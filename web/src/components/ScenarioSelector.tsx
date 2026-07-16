import { useStore } from '../lib/store'

interface ScenarioSummary { id: string; name: string }

export function ScenarioSelector({ scenarios, onSelect }: { scenarios: ScenarioSummary[]; onSelect: (id: string) => void }) {
  const savedId = useStore((s) => s.savedScenarioId)
  const dirty = useStore((s) => s.dirty)
  return (
    <div className="flex items-center gap-2 font-mono text-xs">
      <span className="text-ink-soft">Scenario:</span>
      <select
        value={savedId ?? ''}
        onChange={(e) => onSelect(e.target.value)}
        className="bg-raised border border-hairline rounded px-2 py-1 text-ink"
      >
        {scenarios.map((s) => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </select>
      {dirty && <span title="Unsaved changes" className="w-2 h-2 rounded-full bg-oxide" />}
    </div>
  )
}
