import { useEffect, useRef, useState } from 'react'
import { Panel } from '../components/ui/Panel'
import { RecommendationBand } from '../components/decision/RecommendationBand'
import { RunParams } from '../components/decision/RunParams'
import { ScenarioBand } from '../components/decision/ScenarioBand'
import { ZoneAssumptionsPanel } from '../components/decision/ZoneAssumptionsPanel'
import { ZoneEconomicsTable } from '../components/decision/ZoneEconomicsTable'
import { ExtractionRateBars } from '../viz/ExtractionRateBars'
import { PriceVsBreakevenChart } from '../viz/PriceVsBreakevenChart'
import { postAllocate } from '../lib/api'
import { useStore } from '../lib/store'

interface ScenarioSummary { id: string; name: string; narrative: string }

interface DecisionRouteProps {
  savedScenarios: ScenarioSummary[]
}

export function DecisionRoute({ savedScenarios }: DecisionRouteProps) {
  const draft = useStore((s) => s.draft)
  const forecast = useStore((s) => s.forecast) as any
  const allocation = useStore((s) => s.allocation) as any
  const [activeId, setActiveId] = useState('base')
  const controllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!forecast) return
    const derived = forecast.derived_scenarios
    const activePrice = derived[activeId].price
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    const state = useStore.getState()
    const ticket = state.dispatch()
    const activeScenarioName =
      savedScenarios.find((s) => s.id === state.savedScenarioId)?.name ?? 'Base'
    ;(async () => {
      try {
        const result = await postAllocate<any>(
          {
            active_price: activePrice,
            p10_price: forecast.percentiles.p10,
            zones: draft.zones,
            params: draft.params,
            active_scenario_name: activeScenarioName,
          },
          controller.signal,
        )
        state.commitIfLatest(ticket, { allocation: result } as any)
      } catch (e) {
        if ((e as any).name !== 'AbortError') console.warn(e)
      }
    })()
  }, [forecast, draft.zones, draft.params, activeId])

  if (!forecast || !allocation) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-6 w-1/2 bg-hairline rounded" />
        <div className="h-32 bg-raised rounded" />
        <div className="h-64 bg-graphite/20 rounded" />
      </div>
    )
  }

  const meta = Object.fromEntries(
    draft.zones.map((z, i) => [
      z.id,
      {
        id: z.id,
        name: z.name,
        note: z.id === 'oxide' ? 'strong weathering · free-dig' : z.id === 'trans' ? 'moderate · partial blast' : 'unweathered · drill & blast',
        color: ['#B06A2C', '#9A8467', '#6E7681'][i] ?? '#6E7681',
        capex: z.capex,
      },
    ]),
  )

  const scenarios = [
    { id: 'bear', name: 'Bear', price: forecast.derived_scenarios.bear.price, color: '#A84A2C' },
    { id: 'base', name: 'Base', price: forecast.derived_scenarios.base.price, color: '#5A594F' },
    { id: 'bull', name: 'Bull', price: forecast.derived_scenarios.bull.price, color: '#2E6E52' },
  ]

  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft mb-1.5">Capital allocation</p>
      <h2 className="font-display font-medium text-xl m-0">Where to mine, and how to spend the next dollar</h2>
      <p className="text-ink-soft mt-1 mb-6 max-w-[700px]">
        The engine tests each weathering horizon against two bars plus the P10-downside test, then ranks fundable expansions by NPV per dollar of capex.
      </p>

      <ScenarioBand derived={forecast.derived_scenarios} activeId={activeId} onSelect={setActiveId} />
      <RunParams />

      <RecommendationBand facts={allocation.recommendation} />

      <div className="grid md:grid-cols-2 gap-5">
        <Panel title="Price scenarios vs. zone breakevens" sub="Dashed = selected scenario · bars = each zone's AISC">
          <PriceVsBreakevenChart zones={draft.zones as any} scenarios={scenarios} activeId={activeId} />
        </Panel>
        <Panel title="Extraction rate constraint" sub="Achievable output vs. plant nameplate, t / month">
          <ExtractionRateBars zones={draft.zones} />
        </Panel>
      </div>

      <Panel title="Zone economics at the selected scenario" sub="Capital efficiency = NPV per dollar of incremental capex" className="mb-0">
        <ZoneEconomicsTable perZone={allocation.per_zone} meta={meta} />
      </Panel>

      <ZoneAssumptionsPanel />
    </div>
  )
}
