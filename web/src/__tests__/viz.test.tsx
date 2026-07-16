import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Histogram } from '../viz/Histogram'
import { AttributionWaterfall } from '../viz/AttributionWaterfall'

describe('Histogram', () => {
  it('renders bars and percentile markers', () => {
    const { container } = render(
      <Histogram
        edges={[600, 700, 800, 900, 1000]}
        counts={[10, 20, 30, 40]}
        p10={700}
        p50={850}
        p90={950}
      />,
    )
    expect(container.querySelectorAll('rect').length).toBe(4)
    expect(container.querySelectorAll('line').length).toBe(3)
    expect(container.textContent).toContain('P10')
  })
})

describe('AttributionWaterfall', () => {
  it('renders one bar per contribution', () => {
    const { container } = render(
      <AttributionWaterfall
        contributions={[
          { id: 'china', name: 'China', effect_pct: 9, contribution_usd: 117 },
          { id: 'tariff', name: 'Tariff', effect_pct: 5.6, contribution_usd: 79 },
        ]}
      />,
    )
    expect(container.querySelectorAll('rect').length).toBe(2)
  })
})
