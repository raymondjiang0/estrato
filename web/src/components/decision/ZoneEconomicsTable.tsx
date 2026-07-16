import { money, moneyM, pct, timesX } from '../../lib/format'

interface ZoneEconomics {
  id: string
  prod_tpy: number
  unit_margin_usd: number
  npv_musd: number
  irr_pct: number | null
  capital_eff: number | null
  npv_at_p10_musd: number | null
  status: string
}

interface ZoneMeta { id: string; name: string; note: string; color: string; capex: number }

export function ZoneEconomicsTable({ perZone, meta }: { perZone: ZoneEconomics[]; meta: Record<string, ZoneMeta> }) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-ink-soft uppercase text-[10.5px] tracking-wide">
          <th className="text-left pb-2 border-b border-hairline-strong font-medium">Horizon</th>
          <th className="text-right pb-2 border-b border-hairline-strong font-medium">Achiev. tpy</th>
          <th className="text-right pb-2 border-b border-hairline-strong font-medium">Margin/t</th>
          <th className="text-right pb-2 border-b border-hairline-strong font-medium">Capex</th>
          <th className="text-right pb-2 border-b border-hairline-strong font-medium">NPV</th>
          <th className="text-right pb-2 border-b border-hairline-strong font-medium">IRR</th>
          <th className="text-right pb-2 border-b border-hairline-strong font-medium">NPV/$</th>
          <th className="text-right pb-2 border-b border-hairline-strong font-medium">Status</th>
        </tr>
      </thead>
      <tbody>
        {perZone.map((e) => {
          const m = meta[e.id] ?? { id: e.id, name: e.id, note: '', color: '#6E7681', capex: 0 }
          const pill =
            e.status === 'go' ? 'bg-bull text-white' :
            e.status === 'hold' ? 'bg-oxide-tint text-oxide' :
            'bg-hairline text-ink-soft'
          const label = e.status === 'go' ? 'Unlock' : e.status === 'hold' ? 'Hold' : 'Skip'
          return (
            <tr key={e.id} className="border-b border-hairline last:border-0">
              <td className="py-3">
                <div className="flex items-center gap-2 font-medium"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: m.color }} />{m.name}</div>
                <div className="text-[11px] text-ink-soft">{m.note}</div>
              </td>
              <td className="text-right font-mono py-3">{Math.round(e.prod_tpy).toLocaleString()}</td>
              <td className="text-right font-mono py-3">{money(e.unit_margin_usd)}</td>
              <td className="text-right font-mono py-3">{m.capex === 0 ? '—' : `$${m.capex}M`}</td>
              <td className="text-right font-mono py-3" style={{ color: e.npv_musd >= 0 ? '#2E6E52' : '#A84A2C' }}>{moneyM(e.npv_musd, true)}</td>
              <td className="text-right font-mono py-3">{pct(e.irr_pct)}</td>
              <td className="text-right font-mono py-3">{timesX(e.capital_eff)}</td>
              <td className="text-right py-3">
                <span className={`font-mono text-[11px] px-2.5 py-0.5 rounded-full ${pill}`}>{label}</span>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
