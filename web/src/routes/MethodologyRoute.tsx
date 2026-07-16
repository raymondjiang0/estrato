export function MethodologyRoute() {
  return (
    <article className="max-w-[760px]">
      <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft mb-1.5">How this works</p>
      <h2 className="font-display font-medium text-xl m-0 mb-4">Methodology</h2>
      <p className="text-ink-soft mb-6">Two engines kept separate: a price forecast that carries the uncertainty, and an allocation rule simple enough to audit by hand.</p>

      <Section title="1 · Price forecast — why a driver model, not a trained one">
        <p>Graphite has no liquid futures market and no clean, public, high-frequency price history to train an econometric model on. So instead of a black box, the engine is a <b>transparent driver model</b>.</p>
        <Formula>
          central price = $1300 anchor × Π (1 + effect<sub>i</sub>)<br/>
          uncertainty band = 10,000 Monte Carlo draws, each perturbing effect<sub>i</sub> by Normal(0, σ<sub>i</sub>)<br/>
          bear = P10 · base = P50 · bull = P90
        </Formula>
        <DriverTable />
        <Flag>Upgrade path — a data-trained version would fit atHi/atLo statistically from Fastmarkets / Benchmark / SMM history. Not viable today without a data pipeline.</Flag>
      </Section>

      <Section title="2 · The zones are weathering horizons">
        <p>Santa Cruz is one orebody, layered by weathering. Density rises with depth (2.32 → 2.80 t/m³). That gradient IS the easy-cheap → hard-capital-intensive axis.</p>
      </Section>

      <Section title="3 · Allocation — two bars, a downside test, then capital efficiency">
        <ul className="list-disc pl-6 space-y-2">
          <li><b>Bar 1 — operating breakeven:</b> mine Z if price ≥ AISC(Z).</li>
          <li><b>Bar 2 — hurdle on unlock capital:</b> NPV(active price) &gt; 0 AND IRR(active) ≥ hurdle.</li>
          <li><b>P10-downside test:</b> NPV at the 10th-percentile price &gt; 0 — in 90% of forecast futures, the investment still breaks even.</li>
          <li><b>Rank:</b> capital_efficiency = NPV / capex, fund highest-first in build order.</li>
        </ul>
        <p>Removes the arbitrary scenario-weight problem — the confidence check reads the tail of the MC directly.</p>
      </Section>

      <Section title="4 · Extraction rate is a hard constraint">
        <p>Fresh rock mines slower than free-dig oxide. Each horizon's output caps at the lower of its achievable mine rate and the phase plant nameplate. Fresh rock is mine-rate-limited below the 50 ktpy Phase 3 nameplate.</p>
      </Section>

      <Section title="5 · What's real vs. what you must supply">
        <p><b>Sourced from STS public disclosures:</b> anchor $1,300/t, flake mix (65% coarse), plant nameplates (12/25/50 ktpy), Sprott 2.5% stream, weathering densities.</p>
        <Flag>
          <b>Currently benchmark proxies — awaiting STS data:</b> per-horizon AISC, incremental capex, mine rate, recovery curves, product-mix, WACC, tail royalties. Analogues from Brazilian / African flake ops + STS's Alabama BamaStar PEA.
        </Flag>
        <p><b>What real STS data does:</b> the allocation engine becomes board-decision-grade once real per-horizon numbers replace the proxies. The forecast engine stays structural by design — no amount of company data resolves the underlying market-data problem.</p>
      </Section>
    </article>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8 pb-8 border-b border-hairline last:border-0">
      <h3 className="font-display font-medium text-base mb-3">{title}</h3>
      <div className="space-y-3 text-[13.5px] text-ink-soft">{children}</div>
    </section>
  )
}

function Formula({ children }: { children: React.ReactNode }) {
  return <div className="font-mono text-[12.5px] bg-graphite text-[#EDECE6] rounded-lg px-4 py-3 leading-relaxed">{children}</div>
}

function Flag({ children }: { children: React.ReactNode }) {
  return <div className="border-l-2 border-oxide bg-oxide-tint pl-4 pr-4 py-3 rounded-r-md text-[#7A4A1E] text-[12.5px]">{children}</div>
}

function DriverTable() {
  const rows: [string, string][] = [
    ['China export policy', 'China controls ~60%+ of supply/processing; licensing shifts move price sharply'],
    ['EV / anode demand', 'primary volume driver; growth has lagged forecasts'],
    ['Ex-China new supply', 'Mozambique / Tanzania ramp adds lower-cost tonnes'],
    ['Silicon-anode uptake', 'structural downside to graphite intensity'],
    ['US tariff / friend-shoring', '25% Section 301 tariff on Chinese graphite (2026) lifts ex-China product'],
    ['Coarse-flake capture', 'jumbo/large flake 40–80% over medium/fine; Santa Cruz mix is 65% coarse'],
  ]
  return (
    <table className="w-full text-xs">
      <thead><tr className="text-ink-soft uppercase tracking-wide"><th className="text-left pb-2">Driver</th><th className="text-left pb-2">Evidence</th></tr></thead>
      <tbody>{rows.map(([d, e]) => (
        <tr key={d} className="border-t border-hairline"><td className="py-2 pr-4 font-medium">{d}</td><td className="py-2 font-mono text-ink-soft">{e}</td></tr>
      ))}</tbody>
    </table>
  )
}
