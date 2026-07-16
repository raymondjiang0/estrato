import { useStore } from '../../lib/store'
import { DRIVER_META } from '../../lib/driverMeta'

export function AssumptionsPanel() {
  const anchor = useStore((s) => s.draft.anchor)
  const drivers = useStore((s) => s.draft.drivers)
  const setAnchor = useStore((s) => s.setAnchor)
  const updateDriver = useStore((s) => s.updateDriver)
  return (
    <details className="mt-5 bg-raised border border-hairline rounded-[10px] px-5">
      <summary className="cursor-pointer py-4 font-display font-medium text-[15px] list-none">
        Model assumptions — edit anchor &amp; sensitivities
      </summary>
      <div className="pb-4 space-y-4">
        <div className="flex items-center gap-2 font-medium">
          Anchor price, USD/t
          <input
            type="number"
            value={anchor}
            step={10}
            onChange={(e) => setAnchor(Number(e.target.value) || 0)}
            className="font-mono text-sm w-24 text-right border border-hairline rounded px-2 py-1 bg-paper"
          />
        </div>
        <table className="w-full text-xs">
          <thead>
            <tr className="text-ink-soft uppercase tracking-wide">
              <th className="text-left pb-2">Driver</th>
              <th className="text-right pb-2">Impact hi %</th>
              <th className="text-right pb-2">Impact lo %</th>
              <th className="text-right pb-2">σ %</th>
            </tr>
          </thead>
          <tbody>
            {drivers.map((d) => (
              <tr key={d.id} className="border-t border-hairline">
                <td className="py-2">{DRIVER_META[d.id]?.name ?? d.id}</td>
                {(['atHi', 'atLo', 'sigma'] as const).map((field) => (
                  <td key={field} className="text-right py-2">
                    <input
                      type="number"
                      value={d[field]}
                      onChange={(e) => updateDriver(d.id, { [field]: Number(e.target.value) || 0 } as Partial<typeof d>)}
                      className="font-mono w-20 text-right border border-hairline rounded px-2 py-0.5 bg-paper"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
