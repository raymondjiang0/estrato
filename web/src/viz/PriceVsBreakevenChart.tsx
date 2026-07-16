interface Zone { id: string; name: string; aisc: number }
interface Scenario { id: string; name: string; price: number; color: string }

export function PriceVsBreakevenChart({ zones, scenarios, activeId }: { zones: Zone[]; scenarios: Scenario[]; activeId: string }) {
  const width = 560
  const top = 20
  const bot = 280
  const hh = bot - top
  const pmin = 400
  const pmax = 2100
  const y = (p: number) => top + ((pmax - p) / (pmax - pmin)) * hh
  const zoneColors: Record<string, string> = { oxide: '#B06A2C', trans: '#9A8467', fresh: '#6E7681' }
  return (
    <svg viewBox={`0 0 ${width} 320`} width="100%">
      {[600, 1000, 1400, 1800].map((p) => (
        <g key={p}>
          <line x1={40} y1={y(p)} x2={540} y2={y(p)} stroke="#D6D1C2" strokeWidth={1} />
          <text x={8} y={y(p) + 4} fontSize={10} fill="#5A594F">${p}</text>
        </g>
      ))}
      {zones.map((z, i) => {
        const yy = y(z.aisc)
        const x = 90 + i * 150
        const col = zoneColors[z.id] ?? '#6E7681'
        return (
          <g key={z.id}>
            <line x1={x - 38} y1={yy} x2={x + 38} y2={yy} stroke={col} strokeWidth={3} strokeLinecap="round" />
            <text x={x} y={yy + 16} fontSize={10} fill={col} textAnchor="middle">{z.name}</text>
            <text x={x} y={yy - 8} fontSize={10} fill="#5A594F" textAnchor="middle">${z.aisc}</text>
          </g>
        )
      })}
      {scenarios.map((s) => {
        const on = s.id === activeId
        return (
          <g key={s.id}>
            <line x1={40} y1={y(s.price)} x2={540} y2={y(s.price)} stroke={s.color} strokeWidth={on ? 2.4 : 1.3} strokeDasharray="6 4" opacity={on ? 1 : 0.4} />
            <text x={544} y={y(s.price) + 4} fontSize={11} fill={s.color} fontWeight={on ? 600 : 400}>${s.price}</text>
          </g>
        )
      })}
    </svg>
  )
}
