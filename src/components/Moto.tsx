import './Moto.css'

type Props = {
  /** Rodas girando e empinada balançando. */
  animate?: boolean
  /** Ângulo da empinada, em graus. */
  angle?: number
  className?: string
  title?: string
}

/** Roda com pneu cravado, aro roxo e raios. */
function Wheel({ cx, cy }: { cx: number; cy: number }) {
  const spokes = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 8)
  return (
    <g className="moto__wheel" style={{ transformOrigin: `${cx}px ${cy}px` }}>
      <circle cx={cx} cy={cy} r="25" fill="none" stroke="#1d0634" strokeWidth="11" />
      <circle cx={cx} cy={cy} r="30.5" fill="none" stroke="#1d0634" strokeWidth="3.5" strokeDasharray="4 3.2" />
      <circle cx={cx} cy={cy} r="19.5" fill="none" stroke="var(--moto-rim, #8b4bd6)" strokeWidth="3" />
      {spokes.map((a) => (
        <line
          key={a}
          x1={cx + Math.cos(a) * 19}
          y1={cy + Math.sin(a) * 19}
          x2={cx - Math.cos(a) * 19}
          y2={cy - Math.sin(a) * 19}
          stroke="#c7a5f0"
          strokeWidth="1.3"
        />
      ))}
      <circle cx={cx} cy={cy} r="6" fill="#d9d6e2" stroke="#1d0634" strokeWidth="2.5" />
    </g>
  )
}

/**
 * Moto de trilha empinando, no estilo da logo (verde-lima com detalhes roxos).
 * Puramente decorativa, a não ser que receba `title`.
 */
export function Moto({ animate = false, angle = 18, className = '', title }: Props) {
  const ink = '#1d0634'
  return (
    <svg
      className={`moto ${animate ? 'moto--anim' : ''} ${className}`}
      viewBox="-26 -6 262 196"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      style={{ '--moto-angle': `${-angle}deg` } as React.CSSProperties}
    >
      {/* sombra no chão */}
      <ellipse cx="58" cy="182" rx="40" ry="4.5" fill="rgba(20,4,40,.25)" />
      <g className="moto__body">
        {/* escapamento */}
        <path d="M112 118 L72 104 L52 104" fill="none" stroke="#d9d6e2" strokeWidth="9" strokeLinecap="round" />
        <path d="M112 118 L72 104 L52 104" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" opacity=".5" />
        {/* balança traseira */}
        <path d="M58 150 L118 130" stroke={ink} strokeWidth="9" strokeLinecap="round" />
        <path d="M58 150 L118 130" stroke="#8b4bd6" strokeWidth="4" strokeLinecap="round" />
        {/* quadro */}
        <path d="M112 86 L140 132 L120 132 Z" fill="#8b4bd6" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
        {/* motor */}
        <rect x="104" y="108" width="36" height="30" rx="7" fill="#9b98aa" stroke={ink} strokeWidth="3.5" />
        <circle cx="122" cy="123" r="7" fill="#d9d6e2" stroke={ink} strokeWidth="2.5" />
        {/* paralama traseiro + carenagem lateral */}
        <path
          d="M20 78 Q40 70 72 80 L104 84 L110 102 L78 106 Q58 98 40 92 Z"
          fill="var(--moto-body, #b6e13b)"
          stroke={ink}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* banco */}
        <path d="M56 80 Q80 68 120 76 L118 84 Q84 80 58 86 Z" fill={ink} />
        {/* tanque */}
        <path
          d="M110 78 Q132 62 160 70 L164 84 Q140 90 118 96 Z"
          fill="var(--moto-body, #b6e13b)"
          stroke={ink}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path d="M122 82 Q138 74 154 76" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
        {/* placa de número */}
        <path d="M156 66 L176 58 L180 84 L162 90 Z" fill="#fff" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
        {/* garfo dianteiro */}
        <path d="M170 56 L196 140" stroke={ink} strokeWidth="10" strokeLinecap="round" />
        <path d="M170 56 L196 140" stroke="#d9d6e2" strokeWidth="5" strokeLinecap="round" />
        {/* paralama dianteiro */}
        <path
          d="M174 104 Q196 92 222 104 L214 110 Q196 102 180 110 Z"
          fill="var(--moto-body, #b6e13b)"
          stroke={ink}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* guidão */}
        <path d="M160 50 L184 42" stroke={ink} strokeWidth="5" strokeLinecap="round" />
        <path d="M168 47 L170 56" stroke={ink} strokeWidth="5" strokeLinecap="round" />
        <Wheel cx={58} cy={150} />
        <Wheel cx={196} cy={140} />
      </g>
    </svg>
  )
}
