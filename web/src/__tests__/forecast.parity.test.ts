import { describe, expect, it } from 'vitest'
import fixture from './fixtures/central_price_cases.json'
import { centralPrice, driverEffect } from '../lib/forecast'

describe('centralPrice parity with backend', () => {
  const tol = fixture.tolerance
  for (const c of fixture.cases) {
    it(c.name, () => {
      const got = centralPrice(c.anchor, c.drivers)
      expect(Math.abs(got - c.expected_central)).toBeLessThan(tol)
    })
  }
})

describe('driverEffect', () => {
  it('positive lean uses atHi', () => {
    expect(driverEffect({ id: 'x', s: 0.5, atHi: 30, atLo: -15, sigma: 8 }, 0.5)).toBeCloseTo(15)
  })
  it('negative lean uses atLo', () => {
    expect(driverEffect({ id: 'x', s: -0.5, atHi: 30, atLo: -15, sigma: 8 }, -0.5)).toBeCloseTo(-7.5)
  })
})
