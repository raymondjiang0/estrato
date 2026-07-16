import { centralPrice } from '../../lib/forecast'
import type { DriverDraft } from '../../lib/store'

interface Percentiles { p10: number; p50: number; p90: number }

export function GraphiteBand({ anchor, drivers, percentiles, dimmed }: { anchor: number; drivers: DriverDraft[]; percentiles: Percentiles | null; dimmed: boolean }) {
  const central = centralPrice(anchor, drivers)
  const cells: [string, string, number | null, string][] = [
    ['bear', 'Bear · P10', percentiles?.p10 ?? null, 'downside'],
    ['base', 'Base · P50', percentiles?.p50 ?? central, 'central'],
    ['bull', 'Bull · P90', percentiles?.p90 ?? null, 'upside'],
  ]
  const cellColor = { bear: 'text-[#E0987B]', base: 'text-[#B7BBC2]', bull: 'text-[#7FCBA6]' } as const
  return (
    <div className="bg-graphite rounded-xl p-6 mb-5 text-[#EDECE6]">
      <p className="font-mono text-[11px] uppercase tracking-wider text-[#8D9198]">Scenario band · USD / t concentrate</p>
      <div className="grid grid-cols-3 mt-1.5 rounded-lg overflow-hidden gap-px bg-graphite-line" style={{ transition: 'opacity 200ms' }}>
        {cells.map(([id, label, v, sub]) => (
          <div key={id} className={`bg-graphite-2 py-4 px-5 text-center transition-opacity duration-200 ${dimmed && id !== 'base' ? 'opacity-40' : ''}`}>
            <div className={`text-[11px] uppercase tracking-wider mb-1.5 ${cellColor[id as keyof typeof cellColor]}`}>{label}</div>
            <div className={`font-mono text-2xl font-medium text-white`}>
              {v == null ? '—' : `$${Math.round(v).toLocaleString()}`}
            </div>
            <div className={`text-[11px] mt-1 ${cellColor[id as keyof typeof cellColor]}`}>{sub}</div>
          </div>
        ))}
      </div>
      <p className="text-xs text-[#A7ABA2] mt-4 leading-relaxed">
        Central (deterministic) forecast: <b className="text-white">${Math.round(central).toLocaleString()}/t</b>. Carry these three prices into the Decision tab to size the mine plan.
      </p>
    </div>
  )
}
