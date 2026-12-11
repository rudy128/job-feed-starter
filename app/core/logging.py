"""Loguru setup. Every record carries the current request's trace_id.

On Vercel (or LOG_JSON=1) each record is one JSON line on stdout, so the
dashboard's log search can filter a whole request by trace_id. Locally
the lines are colored and readable.
"""
import json
import logging
import sys
import traceback

from loguru import logger

from app.core.context import current_trace_id


def _add_context(record) -> None:
    extra = record["extra"]
    extra.setdefault("trace_id", current_trace_id())
    extra["_kv"] = " ".join(f"{k}={v}" for k, v in extra.items() if not k.startswith("_") and k != "trace_id")


def _json_sink(message) -> None:
    r = message.record
    payload = {
        "ts": r["time"].isoformat(),
        "level": r["level"].name,
        "msg": r["message"],
        "logger": f'{r["name"]}:{r["function"]}:{r["line"]}',
        **{k: v for k, v in r["extra"].items() if not k.startswith("_")},
    }
    if r["exception"]:
        exc = r["exception"]
        payload["exception"] = "".join(traceback.format_exception(exc.type, exc.value, exc.traceback))
    sys.stdout.write(json.dumps(payload, default=str) + "\n")
    sys.stdout.flush()


_HUMAN = ("<green>{time:HH:mm:ss.SSS}</green> <level>{level: <7}</level> "
          "<cyan>{extra[trace_id]}</cyan> {message} <dim>{extra[_kv]}</dim>")


class _InterceptHandler(logging.Handler):
    """Send stdlib logging (uvicorn, etc.) through loguru so it gets trace ids too."""

    def emit(self, record: logging.LogRecord) -> None:
        try:
            level: str | int = logger.level(record.levelname).name
        except ValueError:
            level = record.levelno
        logger.opt(depth=6, exception=record.exc_info).log(level, record.getMessage())


def setup_logging(level: str = "INFO", json_logs: bool = False) -> None:
    logger.remove()
    logger.configure(patcher=_add_context)
    if json_logs:
        logger.add(_json_sink, level=level, backtrace=False, diagnose=False)
    else:
        logger.add(sys.stderr, level=level, format=_HUMAN, backtrace=False, diagnose=False)

    logging.basicConfig(handlers=[_InterceptHandler()], level=0, force=True)
    for name in ("uvicorn", "uvicorn.error"):
        logging.getLogger(name).handlers = [_InterceptHandler()]
        logging.getLogger(name).propagate = False
    # The middleware already logs one line per request with more detail.
    logging.getLogger("uvicorn.access").disabled = True
    logging.getLogger("httpx").setLevel(logging.WARNING)
