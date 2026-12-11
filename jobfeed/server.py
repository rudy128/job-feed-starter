"""GET /jobs?city=Pune&q=analyst -> JSON list, newest first. Stdlib only.

Run: python -m jobfeed.server [--port 8000]
Add fresher_only=false to include non-fresher posts.
"""
import argparse, json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qs

from jobfeed.feed import load, search

DATA = Path(__file__).resolve().parent.parent / "data" / "jobs.json"

def make_server(jobs, host="127.0.0.1", port=8000):
    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            url = urlsplit(self.path)
            if url.path.rstrip("/") != "/jobs":
                return self.send_json(404, {"error": "not found"})
            qs = {k: v[0] for k, v in parse_qs(url.query).items()}
            fresher_only = qs.get("fresher_only", "true").lower() not in ("false", "0", "no")
            self.send_json(200, search(jobs, city=qs.get("city"), role_contains=qs.get("q"),
                                       fresher_only=fresher_only))

        def send_json(self, status, body):
            data = json.dumps(body).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(data)

    return ThreadingHTTPServer((host, port), Handler)

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--host", default="127.0.0.1")
    p.add_argument("--port", type=int, default=8000)
    a = p.parse_args()
    server = make_server(load(DATA), a.host, a.port)
    print(f"Serving http://{a.host}:{server.server_port}/jobs")
    server.serve_forever()

if __name__ == "__main__":
    main()
