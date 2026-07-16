import { DRIVER_META } from '../../lib/driverMeta'
import { driverEffect } from '../../lib/forecast'
import type { DriverDraft } from '../../lib/store'

export function DriverSlider({ driver, onChange }: { driver: DriverDraft; onChange: (s: number) => void }) {
  const meta = DRIVER_META[driver.id] ?? { name: driver.id, lo: 'Low', hi: 'High' }
  const effect = driverEffect(driver, driver.s)
  const state = Math.abs(driver.s) < 0.12 ? 'status quo' : driver.s > 0 ? meta.hi : meta.lo
  return (
    <div className="mb-4">
      <div className="flex justify-between items-baseline mb-1">
        <span className="text-sm font-medium">{meta.name}</span>
        <span className="font-mono text-[11.5px] text-ink-soft">
          {state} · {effect >= 0 ? '+' : ''}{effect.toFixed(0)}%
        </span>
      </div>
      <input
        type="range"
        min={-100}
        max={100}
        value={driver.s * 100}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
        className="w-full accent-[#1C1E22]"
      />
      <div className="flex justify-between text-[10.5px] text-ink-soft mt-0.5">
        <span>{meta.lo}</span>
        <span>{meta.hi}</span>
      </div>
    </div>
  )
}
