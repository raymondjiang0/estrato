import { moneyM } from '../../lib/format'
import { renderVerdict, type RecommendationFacts } from '../../lib/verdict'

export function RecommendationBand({ facts }: { facts: RecommendationFacts }) {
  const { headline, body } = renderVerdict(facts)
  const slack = facts.p10_slack_musd
  const slackNegative = slack !== null && slack < 0
  const cells: [string, string, string][] = [
    ['Recommended zone', facts.zone_name, facts.capital_deployed_musd > 0 ? 'unlock the horizon' : 'no new capex'],
    ['Capital to deploy', `$${facts.capital_deployed_musd}M`, facts.payback_yr ? `~${facts.payback_yr.toFixed(1)} yr payback` : 'no new capex'],
    ['Site production', `${Math.round(facts.prod_tpy).toLocaleString()} tpy`, `${facts.rate_tpm.toLocaleString()} t/mo achievable`],
    ['Best NPV / $', facts.best_increment_capital_eff !== null ? `${facts.best_increment_capital_eff.toFixed(2)}×` : '—', facts.best_increment_zone_id ?? '—'],
    ['Downside NPV', slack !== null ? moneyM(slack, true) : '—', `@ P10 $${Math.round(facts.p10_price_usd).toLocaleString()}/t`],
  ]
  return (
    <div className="bg-graphite text-[#EDECE6] rounded-xl p-6 mb-5">
      <p className="font-mono text-[11px] uppercase tracking-wider text-[#8D9198] mb-1.5">Recommendation · capital-efficiency ranked</p>
      <h3 className="font-display font-medium text-xl text-white m-0 mb-2">{headline}</h3>
      <p className="text-sm text-[#C9C7BE] mb-4 max-w-[730px] leading-relaxed">{body}</p>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-px bg-graphite-line rounded-lg overflow-hidden">
        {cells.map(([k, v, sub], i) => (
          <div key={k} className="bg-graphite-2 px-4 py-3.5">
            <div className="text-[11px] uppercase tracking-wider text-[#8D9198] mb-1.5">{k}</div>
            <div className={`font-mono text-xl font-medium ${i === 4 && slackNegative ? 'text-bear' : 'text-white'}`}>{v}</div>
            <div className="text-[11.5px] text-[#A7ABA2] mt-1">{sub}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
