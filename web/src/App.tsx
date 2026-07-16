import { useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { Header } from './components/Header'
import { useBootstrap } from './lib/bootstrap'
import { getScenario, postRun } from './lib/api'
import { useStore } from './lib/store'
import { ForecastRoute } from './routes/ForecastRoute'
import { DecisionRoute } from './routes/DecisionRoute'
import { MethodologyRoute } from './routes/MethodologyRoute'

interface ScenarioSummary { id: string; name: string; narrative: string }

export default function App() {
  const [scenarios, setScenarios] = useState<ScenarioSummary[]>([])
  useBootstrap(setScenarios)
  const navigate = useNavigate()

  async function onSelect(id: string) {
    const state = useStore.getState()
    if (state.dirty && !window.confirm('Discard your unsaved changes?')) return
    const ticket = state.dispatch()
    const detail = await getScenario<{ id: string; payload: any }>(id)
    const result = await postRun<{ forecast: any; allocation: any }>(detail.payload)
    state.commitIfLatest(ticket, {
      draft: detail.payload,
      savedScenarioId: id,
      dirty: false,
      forecast: result.forecast,
      allocation: result.allocation,
    })
  }

  return (
    <div className="max-w-[1120px] mx-auto px-8 pb-24">
      <Header scenarios={scenarios} onSelect={onSelect} />
      <Routes>
        <Route path="/" element={<Navigate to="/forecast" replace />} />
        <Route path="/forecast" element={<ForecastRoute onSendToDecision={() => navigate('/decision')} />} />
        <Route path="/decision" element={<DecisionRoute savedScenarios={scenarios} />} />
        <Route path="/methodology" element={<MethodologyRoute />} />
      </Routes>
    </div>
  )
}
