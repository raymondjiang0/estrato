import { useStore } from '../../lib/store'

export function RunParams() {
  const params = useStore((s) => s.draft.params)
  const updateParams = useStore((s) => s.updateParams)
  return (
    <div className="flex gap-5 pt-3.5 mt-3.5 border-t border-hairline text-xs text-ink-soft flex-wrap">
      <ParamField label="Hurdle IRR" suffix="%" value={params.hurdle} step={1} onChange={(v) => updateParams({ hurdle: v })} />
      <ParamField label="Discount rate" suffix="%" value={params.disc} step={0.5} onChange={(v) => updateParams({ disc: v })} />
      <ParamField label="Horizon" suffix="yrs" value={params.horizon} step={1} onChange={(v) => updateParams({ horizon: v })} />
      <ParamField label="Stream royalty" suffix="%" value={params.royalty} step={0.5} onChange={(v) => updateParams({ royalty: v })} />
    </div>
  )
}

function ParamField({ label, suffix, value, step, onChange }: { label: string; suffix: string; value: number; step: number; onChange: (v: number) => void }) {
  return (
    <label className="flex items-center gap-2">
      {label}
      <input
        type="number"
        value={value}
        step={step}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="font-mono w-14 text-right border border-hairline rounded px-1.5 py-0.5 bg-paper text-ink"
      />
      {suffix}
    </label>
  )
}
