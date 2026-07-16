import { useEffect, useMemo, useRef } from 'react'
import { AssumptionsPanel } from '../components/forecast/AssumptionsPanel'
import { DriverGroup } from '../components/forecast/DriverGroup'
import { GraphiteBand } from '../components/forecast/GraphiteBand'
import { Panel } from '../components/ui/Panel'
import { AttributionWaterfall } from '../viz/AttributionWaterfall'
import { Histogram } from '../viz/Histogram'
import { postForecast } from '../lib/api'
import { debounce } from '../lib/debounce'
import { useStore } from '../lib/store'

export function ForecastRoute({ onSendToDecision }: { onSendToDecision: () => void }) {
  const anchor = useStore((s) => s.draft.anchor)
  const drivers = useStore((s) => s.draft.drivers)
  const forecast = useStore((s) => s.forecast) as any
  const loading = useStore((s) => s.loading)
  const controllerRef = useRef<AbortController | null>(null)

  const fireForecast = useMemo(
    () =>
      debounce(async () => {
        controllerRef.current?.abort()
        const controller = new AbortController()
        controllerRef.current = controller
        const state = useStore.getState()
        const ticket = state.dispatch()
        state.commitIfLatest(ticket, { loading: true } as any)
        try {
          const result = await postForecast<any>(
            { anchor: state.draft.anchor, drivers: state.draft.drivers },
            controller.signal,
          )
          state.commitIfLatest(ticket, { forecast: result, loading: false } as any)
        } catch (e) {
          if ((e as any).name !== 'AbortError') console.warn(e)
          state.commitIfLatest(ticket, { loading: false } as any)
        }
      }, 200),
    [],
  )

  useEffect(() => {
    if (drivers.length > 0) fireForecast()
    return () => fireForecast.cancel()
  }, [anchor, drivers, fireForecast])

  if (drivers.length === 0) return <SkeletonBody />

  const percentiles = forecast?.percentiles ?? null

  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft mb-1.5">Price engine</p>
      <h2 className="font-display font-medium text-xl m-0">12-month graphite price outlook</h2>
      <p className="text-ink-soft mt-1 mb-6 max-w-[700px]">
        Set where you think each market force is heading; the engine maps your assumptions to a blended-basket price
        and runs 10,000 Monte Carlo draws around them to produce the scenario band.
      </p>

      <GraphiteBand anchor={anchor} drivers={drivers} percentiles={percentiles} dimmed={loading} />

      <div className="grid md:grid-cols-2 gap-5">
        <Panel title="Market drivers" sub="Your central assumption for each force">
          <DriverGroup />
          <button
            className="mt-4 font-medium text-sm underline underline-offset-4"
            onClick={onSendToDecision}
          >
            Send to allocation →
          </button>
        </Panel>
        <div>
          <Panel title="Outcome distribution" sub="10,000 simulations · P10 / P50 / P90 marked">
            {forecast ? (
              <Histogram
                edges={forecast.histogram.edges}
                counts={forecast.histogram.counts}
                p10={forecast.percentiles.p10}
                p50={forecast.percentiles.p50}
                p90={forecast.percentiles.p90}
                dimmed={loading}
              />
            ) : (
              <div className="h-60 bg-hairline/50 rounded animate-pulse" />
            )}
          </Panel>
          <Panel title="What's moving the forecast" sub={`Each driver's contribution vs. the $${anchor} anchor`} className="mb-0">
            {forecast ? (
              <AttributionWaterfall contributions={forecast.attribution} />
            ) : (
              <div className="h-40 bg-hairline/50 rounded animate-pulse" />
            )}
          </Panel>
        </div>
      </div>

      <AssumptionsPanel />
    </div>
  )
}

function SkeletonBody() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-6 w-1/2 bg-hairline rounded" />
      <div className="h-40 bg-raised rounded" />
      <div className="grid md:grid-cols-2 gap-5">
        <div className="h-64 bg-raised rounded" />
        <div className="h-64 bg-raised rounded" />
      </div>
    </div>
  )
}
