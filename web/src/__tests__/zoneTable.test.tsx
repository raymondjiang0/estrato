import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ZoneEconomicsTable } from '../components/decision/ZoneEconomicsTable'

describe('ZoneEconomicsTable', () => {
  it('renders — for null irr / capital_eff / payback (no crash, no "null")', () => {
    const { container } = render(
      <ZoneEconomicsTable
        perZone={[
          {
            id: 'oxide',
            prod_tpy: 12000,
            unit_margin_usd: 300,
            npv_musd: 0,
            irr_pct: null,
            capital_eff: null,
            npv_at_p10_musd: null,
            status: 'go',
          },
        ]}
        meta={{ oxide: { id: 'oxide', name: 'Oxide', note: 'strong', color: '#B06A2C', capex: 0 } }}
      />,
    )
    expect(container.textContent).not.toContain('null')
    expect(container.textContent).not.toContain('NaN')
    expect(container.textContent).toContain('—')
  })
})
