interface Zone { id: string; name: string; rate_tpm: number; plant_cap_tpm: number }

export function ExtractionRateBars({ zones }: { zones: Zone[] }) {
  const maxR = 4600
  const bx = (v: number) => (v / maxR) * 230
  const zoneColors: Record<string, string> = { oxide: '#B06A2C', trans: '#9A8467', fresh: '#6E7681' }
  return (
    <svg viewBox="0 0 360 320" width="100%">
      {zones.map((z, i) => {
        const yy = 40 + i * 80
        const ach = Math.min(z.rate_tpm, z.plant_cap_tpm)
        const col = zoneColors[z.id] ?? '#6E7681'
        return (
          <g key={z.id}>
            <rect x={120} y={yy} width={bx(z.plant_cap_tpm)} height={22} rx={3} fill="#DEDACC" />
            <rect x={120} y={yy} width={bx(ach)} height={22} rx={3} fill={col} />
            <text x={114} y={yy + 15} fontSize={11} fill="#1C1E22" textAnchor="end">{z.name}</text>
            <text x={124 + bx(z.plant_cap_tpm) + 6} y={yy + 15} fontSize={10.5} fill="#5A594F" fontFamily="IBM Plex Mono">
              {ach < z.plant_cap_tpm ? `${ach.toLocaleString()} (cap ${z.plant_cap_tpm.toLocaleString()})` : `${ach.toLocaleString()}`}
            </text>
          </g>
        )
      })}
      <text x={120} y={300} fontSize={10} fill="#8D8B80">Solid = achievable · faded = plant nameplate</text>
    </svg>
  )
}
