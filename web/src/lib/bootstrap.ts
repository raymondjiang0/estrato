import { useEffect } from 'react'
import { getScenario, listScenarios, postRun } from './api'
import { useStore } from './store'

interface ScenarioSummary { id: string; name: string; narrative: string }
interface ScenarioDetail extends ScenarioSummary { payload: any }
interface RunResponse { forecast: any; allocation: any; active_scenario_id: string }

const BASE_SEED_ID = 'base-2026-consensus'

export function useBootstrap(setScenarios: (s: ScenarioSummary[]) => void) {
  useEffect(() => {
    let cancelled = false
    const controller = new AbortController()
    ;(async () => {
      try {
        const list = await listScenarios<ScenarioSummary[]>(controller.signal)
        if (cancelled) return
        setScenarios(list)
        const base = await getScenario<ScenarioDetail>(BASE_SEED_ID, controller.signal)
        if (cancelled) return
        const ticket = useStore.getState().dispatch()
        const result = await postRun<RunResponse>(base.payload, controller.signal)
        if (cancelled) return
        useStore.getState().commitIfLatest(ticket, {
          draft: base.payload,
          savedScenarioId: BASE_SEED_ID,
          dirty: false,
          forecast: result.forecast,
          allocation: result.allocation,
          loading: false,
        })
      } catch (e) {
        if (!cancelled) console.warn('bootstrap failed', e)
      }
    })()
    return () => {
      cancelled = true
      controller.abort()
    }
  }, [setScenarios])
}
