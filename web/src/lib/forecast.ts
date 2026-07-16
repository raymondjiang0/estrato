export interface Driver {
  id: string
  s: number
  atHi: number
  atLo: number
  sigma: number
}

export function driverEffect(d: Driver, s: number): number {
  return s >= 0 ? s * d.atHi : -s * d.atLo
}

export function centralPrice(anchor: number, drivers: Driver[]): number {
  let price = anchor
  for (const d of drivers) {
    price *= 1 + driverEffect(d, d.s) / 100
  }
  return price
}
