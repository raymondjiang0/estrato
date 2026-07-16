import { describe, expect, it } from 'vitest'
import { renderVerdict, type RecommendationFacts } from '../lib/verdict'

const base: RecommendationFacts = {
  zone_id: 'trans',
  zone_name: 'Transition',
  capital_deployed_musd: 35,
  prod_tpy: 25000,
  rate_tpm: 2083,
  payback_yr: 3.1,
  npv_at_active_musd: 83.3,
  p10_price_usd: 1259,
  npv_at_p10_musd: 42.2,
  p10_slack_musd: 42.2,
  p10_test_passed: true,
  rate_limited: false,
  deepest_index: 1,
  best_increment_zone_id: 'trans',
  best_increment_capital_eff: 2.38,
  ranking: [{ zone_id: 'trans', capital_eff: 2.38 }],
  active_scenario_name: 'Base — 2026 consensus',
}

describe('renderVerdict', () => {
  it('base path — fund transition, hold fresh (P10 catches fresh)', () => {
    const v = renderVerdict(base)
    expect(v.headline).toContain('$35M')
    expect(v.body).toContain('P10-downside test')
    expect(v.body).toContain('42') // slack
  })

  it('bull path — fund through fresh', () => {
    const v = renderVerdict({ ...base, zone_id: 'fresh', zone_name: 'Fresh rock', capital_deployed_musd: 110, deepest_index: 2, rate_limited: true })
    expect(v.headline).toContain('$110M')
    expect(v.body).toContain('rock')
  })

  it('bear path — hold at oxide', () => {
    const v = renderVerdict({ ...base, zone_id: 'oxide', zone_name: 'Oxide', capital_deployed_musd: 0, deepest_index: 0, npv_at_p10_musd: null, p10_slack_musd: null })
    expect(v.headline.toLowerCase()).toContain('hold at oxide')
  })

  it('deep bear path — run to contract', () => {
    const v = renderVerdict({ ...base, zone_id: 'oxide', zone_name: 'Oxide', capital_deployed_musd: 0, deepest_index: 0, p10_test_passed: false, npv_at_p10_musd: null, p10_slack_musd: null })
    expect(v.headline.toLowerCase()).toMatch(/run to contract|balance sheet/)
  })
})
