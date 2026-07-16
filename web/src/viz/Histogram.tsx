import { scaleLinear } from 'd3-scale'

interface Props {
  edges: number[]
  counts: number[]
  p10: number
  p50: number
  p90: number
  width?: number
  height?: number
  dimmed?: boolean
}

export function Histogram({ edges, counts, p10, p50, p90, width = 520, height = 240, dimmed = false }: Props) {
  const pad = 28
  const lo = edges[0]
  const hi = edges[edges.length - 1]
  const maxC = Math.max(1, ...counts)
  const x = scaleLinear().domain([lo, hi]).range([pad, width - 10])
  const barWidth = (width - pad - 10) / counts.length - 1.5

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" style={{ opacity: dimmed ? 0.4 : 1, transition: 'opacity 200ms' }}>
      {counts.map((c, i) => {
        const bx = x(edges[i])
        const bh = (c / maxC) * (height - pad - 24)
        return <rect key={i} x={bx} y={height - 24 - bh} width={Math.max(1, barWidth)} height={bh} rx={1.5} fill="#C9C2AE" />
      })}
      {[[p10, 'P10', '#A84A2C'], [p50, 'P50', '#1C1E22'], [p90, 'P90', '#2E6E52']].map(([v, lab, col], i) => {
        const xx = x(v as number)
        return (
          <g key={i}>
            <line x1={xx} y1={12} x2={xx} y2={height - 24} stroke={col as string} strokeWidth={1.5} strokeDasharray="3 2" />
            <text x={xx} y={9} fontSize={10} fill={col as string} textAnchor="middle" fontFamily="IBM Plex Mono">
              {lab} ${Math.round(v as number)}
            </text>
          </g>
        )
      })}
      {[600, 1200, 1800, 2400].map((v) => (
        <text key={v} x={x(v)} y={height - 8} fontSize={9.5} fill="#8D8B80" textAnchor="middle" fontFamily="IBM Plex Mono">
          ${v}
        </text>
      ))}
    </svg>
  )
}
