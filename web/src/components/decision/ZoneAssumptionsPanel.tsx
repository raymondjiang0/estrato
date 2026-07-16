import { useStore } from '../../lib/store'

export function ZoneAssumptionsPanel() {
  const zones = useStore((s) => s.draft.zones)
  const updateZone = useStore((s) => s.updateZone)
  const fields: [keyof (typeof zones)[number], string, number][] = [
    ['aisc', 'AISC $/t', 10],
    ['capex', 'Capex $M', 1],
    ['rate_tpm', 'Mine rate t/mo', 50],
    ['plant_cap_tpm', 'Plant cap t/mo', 50],
  ]
  return (
    <details className="mt-5 bg-raised border border-hairline rounded-[10px] px-5">
      <summary className="cursor-pointer py-4 font-display font-medium text-[15px] list-none">
        Zone cost &amp; capacity assumptions — edit the benchmark proxies
      </summary>
      <div className="pb-4">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-ink-soft uppercase tracking-wide">
              <th className="text-left pb-2">Horizon</th>
              {fields.map(([, label]) => <th key={label} className="text-right pb-2">{label}</th>)}
            </tr>
          </thead>
          <tbody>
            {zones.map((z) => (
              <tr key={z.id} className="border-t border-hairline">
                <td className="py-2 font-medium">{z.name}</td>
                {fields.map(([field, , step]) => (
                  <td key={String(field)} className="text-right py-2">
                    <input
                      type="number"
                      value={z[field] as number}
                      step={step}
                      onChange={(e) => updateZone(z.id, { [field]: Number(e.target.value) || 0 } as any)}
                      className="font-mono w-24 text-right border border-hairline rounded px-2 py-0.5 bg-paper"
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
