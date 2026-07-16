export interface RecommendationFacts {
  zone_id: string
  zone_name: string
  capital_deployed_musd: number
  prod_tpy: number
  rate_tpm: number
  payback_yr: number | null
  npv_at_active_musd: number
  p10_price_usd: number
  npv_at_p10_musd: number | null
  p10_slack_musd: number | null
  p10_test_passed: boolean
  rate_limited: boolean
  deepest_index: number
  best_increment_zone_id: string | null
  best_increment_capital_eff: number | null
  ranking: { zone_id: string; capital_eff: number }[]
  active_scenario_name: string
}

export function renderVerdict(f: RecommendationFacts): { headline: string; body: string } {
  const scenario = f.active_scenario_name
  if (f.capital_deployed_musd === 0) {
    if (!f.p10_test_passed) {
      return {
        headline: 'Protect the balance sheet — run to contract only',
        body: `At the ${scenario} outlook ($${Math.round(f.p10_price_usd).toLocaleString()}/t P10), even oxide margins are thin. Run only to meet contracted offtake; commit no expansion capital.`,
      }
    }
    return {
      headline: 'Hold at oxide — defer expansion capital',
      body: `At the ${scenario} outlook, no expansion earns the hurdle on its capital. Run the already-built oxide zone for cash flow and hold Phase 2/3 spend — the low-capital retreat the framework calls for in a soft market.`,
    }
  }

  const slack = f.p10_slack_musd ?? 0
  const rateLimitedNote = f.rate_limited
    ? `The mine feeds only ${f.rate_tpm.toLocaleString()} t/mo of fresh ore, so achievable output (${Math.round(f.prod_tpy).toLocaleString()} tpy) sits below plant nameplate. `
    : ''
  return {
    headline: `Deploy $${f.capital_deployed_musd}M — ${f.zone_name} unlocked`,
    body: `The ${scenario} outlook makes ${f.zone_name} the deepest horizon clearing all three gates. ${rateLimitedNote}Clears the P10-downside test with $${Math.round(slack)}M of slack on $${f.capital_deployed_musd}M of capex. Best marginal dollar goes to ${f.best_increment_zone_id ?? f.zone_id} (${(f.best_increment_capital_eff ?? 0).toFixed(2)}× NPV per $).`,
  }
}
