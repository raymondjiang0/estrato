interface Derived { bear: { price: number }; base: { price: number }; bull: { price: number } }

export function ScenarioBand({ derived, activeId, onSelect }: { derived: Derived | null; activeId: string; onSelect: (id: string) => void }) {
  const items: [string, string, string, number][] = derived
    ? [
        ['bear', 'Bear · P10', '#A84A2C', derived.bear.price],
        ['base', 'Base · P50', '#5A594F', derived.base.price],
        ['bull', 'Bull · P90', '#2E6E52', derived.bull.price],
      ]
    : []
  return (
    <div className="bg-raised border border-hairline rounded-[10px] px-5 py-4 mb-5">
      <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft mb-2.5">Price outlook · blended basket, USD / t</p>
      <div className="flex gap-3 flex-wrap">
        {items.map(([id, label, color, price]) => (
          <button
            key={id}
            onClick={() => onSelect(id)}
            className={`flex-1 min-w-[150px] border rounded-lg px-3 py-2.5 bg-paper text-left ${id === activeId ? 'border-ink shadow-[0_0_0_1.5px_var(--tw-shadow-color)] shadow-ink' : 'border-hairline'}`}
          >
            <div className="text-[11px] uppercase tracking-wider text-ink-soft flex justify-between items-center mb-1.5">
              {label}
              <span className="w-2 h-2 rounded-sm" style={{ background: color }} />
            </div>
            <div className="font-mono text-lg font-medium">${Math.round(price).toLocaleString()}</div>
          </button>
        ))}
      </div>
    </div>
  )
}
