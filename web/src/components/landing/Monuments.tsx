import { motion } from 'motion/react'
import { useId, type ReactNode } from 'react'

/**
 * Flat silhouettes of each city's landmark, drawn in the current text colour.
 * Openings (arches, windows) are cut out with a mask so the card shows
 * through, and a soft glow pulses inside a few of them.
 * All drawings share a 200 x 150 box with the ground at y = 150.
 */

type Drawing = { body: ReactNode; holes: ReactNode; glow?: ReactNode }

const arch = (x1: number, x2: number, spring: number, peak: number) => {
  const mid = (x1 + x2) / 2
  return `M${x1} 150 V${spring} Q${x1} ${peak + (spring - peak) * 0.35} ${mid} ${peak} Q${x2} ${peak + (spring - peak) * 0.35} ${x2} ${spring} V150 Z`
}

const DRAWINGS: Record<string, Drawing> = {
  // Gateway of India: one tall pointed arch between smaller arches, four turrets.
  mumbai: {
    body: (
      <>
        <rect x="28" y="62" width="144" height="88" />
        <rect x="24" y="54" width="152" height="9" rx="1" />
        {[30, 72, 118, 160].map((x) => (
          <g key={x}>
            <rect x={x} y="32" width="10" height="23" />
            <path d={`M${x - 1} 33 Q${x + 5} 20 ${x + 11} 33 Z`} />
          </g>
        ))}
        <rect x="82" y="40" width="36" height="15" />
        <path d="M86 41 Q100 26 114 41 Z" />
      </>
    ),
    holes: (
      <>
        <path d={arch(84, 116, 98, 68)} />
        <path d={arch(42, 62, 120, 100)} />
        <path d={arch(138, 158, 120, 100)} />
        {[44, 52, 140, 148].map((x) => (
          <rect key={x} x={x} y="74" width="5" height="12" rx="2.5" />
        ))}
      </>
    ),
    glow: <path d={arch(84, 116, 98, 68)} />,
  },
  // India Gate: a stepped arch with a shallow bowl on top.
  'new delhi': {
    body: (
      <>
        <rect x="38" y="142" width="124" height="8" />
        <rect x="48" y="135" width="104" height="8" />
        <rect x="60" y="52" width="80" height="84" />
        <rect x="55" y="45" width="90" height="8" />
        <rect x="65" y="31" width="70" height="15" />
        <rect x="74" y="23" width="52" height="9" />
        <path d="M82 24 Q100 6 118 24 Z" />
      </>
    ),
    holes: (
      <>
        <path d="M84 136 V92 A16 16 0 0 1 116 92 V136 Z" />
        <rect x="66" y="60" width="8" height="70" rx="1" />
        <rect x="126" y="60" width="8" height="70" rx="1" />
      </>
    ),
    glow: <path d="M84 136 V92 A16 16 0 0 1 116 92 V136 Z" />,
  },
  // Charminar: square arch block with a minaret at each corner.
  hyderabad: {
    body: (
      <>
        <rect x="52" y="72" width="96" height="78" />
        <rect x="56" y="58" width="88" height="15" />
        {[40, 148].map((x) => (
          <g key={x}>
            <rect x={x} y="30" width="12" height="120" />
            {[62, 92, 120].map((y) => (
              <rect key={y} x={x - 3} y={y} width="18" height="5" rx="1" />
            ))}
            <path d={`M${x - 1} 31 Q${x + 6} 12 ${x + 13} 31 Z`} />
            <rect x={x + 5.25} y="6" width="1.5" height="9" />
          </g>
        ))}
      </>
    ),
    holes: (
      <>
        <path d={arch(78, 122, 112, 82)} />
        {[62, 78, 94, 110, 126].map((x) => (
          <path key={x} d={`M${x} 71 V65 Q${x + 6} 59 ${x + 12} 65 V71 Z`} />
        ))}
      </>
    ),
    glow: <path d={arch(78, 122, 112, 82)} />,
  },
  // Vidhana Soudha: long wings, a pillared portico and a central dome.
  bengaluru: {
    body: (
      <>
        <rect x="8" y="100" width="184" height="50" />
        <rect x="64" y="76" width="72" height="9" />
        <rect x="68" y="84" width="64" height="66" />
        <rect x="78" y="56" width="44" height="21" />
        <path d="M80 57 Q100 20 120 57 Z" />
        <rect x="99.25" y="12" width="1.5" height="12" />
        <path d="M12 101 Q22 86 32 101 Z" />
        <path d="M168 101 Q178 86 188 101 Z" />
      </>
    ),
    holes: (
      <>
        {[73, 83, 93, 103, 113, 123].map((x) => (
          <rect key={x} x={x} y="90" width="5" height="60" />
        ))}
        {[16, 30, 44, 148, 162, 176].map((x) => (
          <rect key={x} x={x} y="110" width="7" height="12" rx="1" />
        ))}
        {[16, 30, 44, 148, 162, 176].map((x) => (
          <rect key={`b${x}`} x={x} y="130" width="7" height="12" rx="1" />
        ))}
      </>
    ),
    glow: (
      <>
        {[16, 30, 44, 148, 162, 176].map((x) => (
          <rect key={x} x={x} y="110" width="7" height="12" rx="1" />
        ))}
      </>
    ),
  },
  // Shaniwar Wada: crenellated fort wall, round bastions and the big gate.
  pune: {
    body: (
      <>
        <rect x="8" y="88" width="184" height="62" />
        {Array.from({ length: 23 }, (_, i) => (
          <rect key={i} x={10 + i * 8} y="82" width="5" height="7" />
        ))}
        {[60, 116].map((x) => (
          <g key={x}>
            <rect x={x} y="62" width="24" height="88" rx="6" />
            {[0, 7, 14].map((d) => (
              <rect key={d} x={x + 2 + d} y="55" width="5" height="8" />
            ))}
          </g>
        ))}
        <rect x="2" y="72" width="18" height="78" rx="5" />
        <rect x="180" y="72" width="18" height="78" rx="5" />
      </>
    ),
    holes: (
      <>
        <path d={arch(88, 112, 118, 96)} />
        {[66, 122].map((x) => (
          <rect key={x} x={x + 4} y="80" width="4" height="9" rx="2" />
        ))}
      </>
    ),
    glow: <path d={arch(88, 112, 118, 96)} />,
  },
  // Gurugram: Cyber City glass towers.
  gurugram: {
    body: (
      <>
        <path d="M30 150 V54 L66 36 V150 Z" />
        <rect x="74" y="22" width="40" height="128" />
        <rect x="92.5" y="4" width="3" height="19" />
        <path d="M122 150 V70 Q140 56 158 70 V150 Z" />
        <rect x="162" y="96" width="26" height="54" />
      </>
    ),
    holes: (
      <>
        {Array.from({ length: 11 }, (_, i) => (
          <rect key={i} x="79" y={30 + i * 11} width="30" height="3" />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={`a${i}`} x="35" y={62 + i * 10} width="26" height="3" />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={`c${i}`} x="127" y={78 + i * 10} width="26" height="3" />
        ))}
      </>
    ),
    glow: (
      <>
        {[3, 6, 9].map((i) => (
          <rect key={i} x="79" y={30 + i * 11} width="30" height="3" />
        ))}
      </>
    ),
  },
  // Working from home.
  remote: {
    body: (
      <>
        <path d="M92 80 L142 42 L192 80 Z" />
        <rect x="100" y="78" width="84" height="72" />
        <rect x="164" y="48" width="10" height="20" />
        <circle cx="58" cy="100" r="22" />
        <rect x="56" y="114" width="4" height="36" />
      </>
    ),
    holes: (
      <>
        <rect x="112" y="94" width="24" height="20" rx="1" />
        <rect x="152" y="112" width="18" height="38" rx="1" />
      </>
    ),
    glow: <rect x="112" y="94" width="24" height="20" rx="1" />,
  },
}
DRAWINGS.delhi = DRAWINGS['new delhi']
DRAWINGS.bangalore = DRAWINGS.bengaluru
DRAWINGS.gurgaon = DRAWINGS.gurugram

export function hasMonument(city: string) {
  return city.toLowerCase() in DRAWINGS
}

export function Monument({ city }: { city: string }) {
  const id = useId()
  const drawing = DRAWINGS[city.toLowerCase()]
  if (!drawing) return null
  return (
    <svg viewBox="0 0 200 150" preserveAspectRatio="xMaxYMax meet" aria-hidden className="h-full w-full">
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="150">
          <rect width="200" height="150" fill="white" />
          <g fill="black">{drawing.holes}</g>
        </mask>
      </defs>
      <motion.g
        initial={{ y: 36, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ delay: 0.15, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      >
        {drawing.glow && <g className="animate-glow fill-current">{drawing.glow}</g>}
        <g mask={`url(#${id})`} className="fill-current opacity-[0.22]">
          {drawing.body}
        </g>
      </motion.g>
    </svg>
  )
}
