interface Contribution {
  id: string
  name: string
  effect_pct: number
  contribution_usd: number
}

export function AttributionWaterfall({ contributions, width = 520 }: { contributions: Contribution[]; width?: number }) {
  const rowH = 26
  const x0 = 150
  const maxAbs = Math.max(60, ...contributions.map((c) => Math.abs(c.contribution_usd)))
  const scale = (width - x0 - 70) / (maxAbs * 2)
  const zero = x0 + (width - x0 - 70) / 2
  const height = 14 + contributions.length * rowH + 8
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%">
      {contributions.map((c, i) => {
        const y = 14 + i * rowH
        const w = Math.abs(c.contribution_usd) * scale
        const pos = c.contribution_usd >= 0
        return (
          <g key={c.id}>
            <rect x={pos ? zero : zero - w} y={y} width={Math.max(1, w)} height={16} rx={2} fill={pos ? '#2E6E52' : '#A84A2C'} opacity={Math.abs(c.contribution_usd) < 1 ? 0.25 : 0.85} />
            <text x={x0 - 8} y={y + 12} fontSize={11} fill="#1C1E22" textAnchor="end">
              {c.name.replace(' / friend-shoring', '')}
            </text>
            <text x={pos ? zero + w + 5 : zero - w - 5} y={y + 12} fontSize={10} fill="#5A594F" textAnchor={pos ? 'start' : 'end'} fontFamily="IBM Plex Mono">
              {c.contribution_usd >= 0 ? '+' : '−'}${Math.abs(Math.round(c.contribution_usd))}
            </text>
          </g>
        )
      })}
      <line x1={zero} y1={8} x2={zero} y2={height - 8} stroke="#BEB8A6" strokeWidth={1} />
    </svg>
  )
}
