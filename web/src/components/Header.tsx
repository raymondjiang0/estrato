import { NavLink } from 'react-router-dom'
import { ScenarioSelector } from './ScenarioSelector'

interface ScenarioSummary { id: string; name: string }

export function Header({ scenarios, onSelect }: { scenarios: ScenarioSummary[]; onSelect: (id: string) => void }) {
  return (
    <header className="flex items-end justify-between pt-8 pb-5 border-b border-hairline-strong mb-6 flex-wrap gap-4">
      <div className="flex items-baseline gap-3">
        <h1 className="font-display font-semibold text-[27px] m-0">Estrato</h1>
        <span className="font-mono text-xs text-ink-soft">
          graphite forecast → mine allocation
          <span className="block text-[11.5px] mt-0.5">South Star Battery Metals · Santa Cruz, Bahia (TSXV: STS)</span>
        </span>
      </div>
      <nav className="flex gap-1 items-center">
        <TabLink to="/forecast">Forecast</TabLink>
        <TabLink to="/decision">Decision</TabLink>
        <TabLink to="/methodology">Methodology</TabLink>
        <div className="ml-4">
          <ScenarioSelector scenarios={scenarios} onSelect={onSelect} />
        </div>
      </nav>
    </header>
  )
}

function TabLink({ to, children }: { to: string; children: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `text-sm font-medium px-3.5 py-2 rounded ${isActive ? 'bg-raised text-ink shadow-[inset_0_0_0_1px_var(--tw-shadow-color)] shadow-hairline-strong' : 'text-ink-soft'}`
      }
    >
      {children}
    </NavLink>
  )
}
