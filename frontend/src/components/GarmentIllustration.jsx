import { isLightColor } from '../utils/format.js'

// Flat SVG garment drawings used as product images until real photos
// (Azure Blob Storage) arrive in Phase 5. Each garment is filled with the product colour.

const TEE =
  'M70 30 L50 36 L20 62 L36 90 L56 78 L56 210 L144 210 L144 78 L164 90 L180 62 L150 36 L130 30 C124 42 112 48 100 48 C88 48 76 42 70 30 Z'
const LONG_SLEEVE =
  'M68 30 L46 38 L28 78 L18 198 L40 202 L54 108 L56 214 L144 214 L146 108 L160 202 L182 198 L172 78 L154 38 L132 30 C126 42 114 48 100 48 C86 48 74 42 68 30 Z'
const TROUSERS =
  'M62 20 L138 20 L144 64 L152 222 L112 222 L100 96 L88 222 L48 222 L56 64 Z'
const NECKLINE = 'M68 30 C74 42 86 48 100 48 C114 48 126 42 132 30'

function Cuffs() {
  return (
    <>
      <path d="M20 186 L41 190" />
      <path d="M180 186 L159 190" />
    </>
  )
}

function RibHem({ y = 204 }) {
  return (
    <>
      <path d={`M56 ${y} H144`} />
      <path d={`M56 ${y + 4} H144`} />
    </>
  )
}

const GARMENTS = {
  tshirt: ({ fill }) => (
    <>
      <path d={TEE} fill={fill} />
      <path d="M74 31 C80 41 90 45 100 45 C110 45 120 41 126 31" />
      <path d="M56 202 H144" />
    </>
  ),
  polo: ({ fill, line }) => (
    <>
      <path d={TEE} fill={fill} />
      <path d="M70 30 L82 56 L100 44 L118 56 L130 30 C122 38 112 42 100 42 C88 42 78 38 70 30 Z" fill={fill} />
      <path d="M100 44 V86" />
      <circle cx="100" cy="60" r="2.2" fill={line} stroke="none" />
      <circle cx="100" cy="74" r="2.2" fill={line} stroke="none" />
      <path d="M25 66 L40 86" />
      <path d="M175 66 L160 86" />
    </>
  ),
  shirt: ({ fill, line }) => (
    <>
      <path d={LONG_SLEEVE} fill={fill} />
      <path d="M68 30 L84 62 L100 46 L116 62 L132 30 C124 40 112 44 100 44 C88 44 76 40 68 30 Z" fill={fill} />
      <path d="M100 46 V214" />
      {[78, 106, 134, 162, 190].map((y) => (
        <circle key={y} cx="104" cy={y} r="2" fill={line} stroke="none" />
      ))}
      <path d="M66 84 H86 V102 H66 Z" />
      <Cuffs />
    </>
  ),
  turtleneck: ({ fill }) => (
    <>
      <path d={LONG_SLEEVE} fill={fill} />
      <path d="M67 30 L74 8 L126 8 L133 30 C126 54 74 54 67 30 Z" fill={fill} />
      <path d="M72 19 H128" />
      <RibHem />
      <Cuffs />
    </>
  ),
  quarterzip: ({ fill, line }) => (
    <>
      <path d={LONG_SLEEVE} fill={fill} />
      <path d="M66 30 L72 14 L128 14 L134 30 C126 54 74 54 66 30 Z" fill={fill} />
      <path d="M100 15 V96" />
      <rect x="96.5" y="94" width="7" height="12" rx="2" fill={line} stroke="none" />
      <RibHem />
      <Cuffs />
    </>
  ),
  sweater: ({ fill }) => (
    <>
      <path d={LONG_SLEEVE} fill={fill} />
      <path d={NECKLINE} />
      <path d="M75 31 C81 41 90 44 100 44 C110 44 119 41 125 31" />
      <RibHem />
      <Cuffs />
    </>
  ),
  trousers: ({ fill }) => (
    <>
      <path d={TROUSERS} fill={fill} />
      <path d="M60 32 H140" />
      <path d="M100 32 V78" />
      <path d="M76 44 L70 222" opacity="0.5" />
      <path d="M124 44 L130 222" opacity="0.5" />
    </>
  ),
  jeans: ({ fill }) => (
    <>
      <path d={TROUSERS} fill={fill} />
      <path d="M60 32 H140" />
      <path d="M100 32 V76 C100 84 95 88 90 88" />
      <path d="M62 36 C72 52 80 54 86 40" />
      <path d="M138 36 C128 52 120 54 114 40" />
      <path d="M51 212 H87" strokeDasharray="3 3" />
      <path d="M113 212 H149" strokeDasharray="3 3" />
    </>
  ),
  belt: ({ fill }) => (
    <>
      <rect x="8" y="108" width="184" height="26" rx="3" fill={fill} />
      <path d="M16 113 H184" strokeDasharray="3 3" opacity="0.6" />
      <path d="M16 129 H184" strokeDasharray="3 3" opacity="0.6" />
      <rect x="34" y="99" width="32" height="44" rx="4" fill="none" stroke="#a8946c" strokeWidth="5" />
      <path d="M50 121 H72" stroke="#a8946c" strokeWidth="3" />
      {[124, 140, 156].map((x) => (
        <circle key={x} cx={x} cy="121" r="2.6" fill="rgba(0,0,0,0.45)" stroke="none" />
      ))}
    </>
  ),
}

export default function GarmentIllustration({ garment = 'tshirt', color = '#1f2a44', title, className }) {
  const Shape = GARMENTS[garment] ?? GARMENTS.tshirt
  const light = isLightColor(color)
  const line = light ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.22)'

  return (
    <svg
      className={className}
      viewBox="0 0 200 232"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <g
        stroke={line}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        style={{ filter: `drop-shadow(0 10px 14px rgba(40, 30, 20, 0.14))` }}
      >
        <Shape fill={color} line={line} />
      </g>
    </svg>
  )
}
