import { useStore } from '../lib/store'

export function ForecastRoute({ onSendToDecision }: { onSendToDecision: () => void }) {
  const draft = useStore((s) => s.draft)
  if (!draft.drivers.length) return <SkeletonBody />
  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft mb-1.5">Price engine</p>
      <h2 className="font-display font-medium text-xl m-0">12-month graphite price outlook</h2>
      <p className="text-ink-soft mt-1 mb-6 max-w-[700px]">
        Forecast body (drivers, band, histogram, waterfall) — see Task 20.
      </p>
      <button className="text-sm font-medium underline" onClick={onSendToDecision}>Send to allocation →</button>
    </div>
  )
}

function SkeletonBody() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-6 w-1/2 bg-hairline rounded" />
      <div className="h-40 bg-raised rounded" />
      <div className="grid grid-cols-2 gap-4">
        <div className="h-64 bg-raised rounded" />
        <div className="h-64 bg-raised rounded" />
      </div>
    </div>
  )
}
