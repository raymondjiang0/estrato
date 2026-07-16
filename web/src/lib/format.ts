export function money(v: number | null | undefined, _digits = 0): string {
  if (v === null || v === undefined || Number.isNaN(v)) return '—'
  return `$${Math.round(v).toLocaleString()}`
}

export function moneyM(v: number | null | undefined, sign = false): string {
  if (v === null || v === undefined || Number.isNaN(v)) return '—'
  const rounded = Math.round(v)
  if (sign) return `${rounded >= 0 ? '+' : '−'}$${Math.abs(rounded)}M`
  return `$${rounded}M`
}

export function pct(v: number | null | undefined, digits = 0): string {
  if (v === null || v === undefined || Number.isNaN(v)) return '—'
  return `${v.toFixed(digits)}%`
}

export function timesX(v: number | null | undefined): string {
  if (v === null || v === undefined || Number.isNaN(v)) return '—'
  return `${v.toFixed(2)}×`
}

export function formatOrDash<T>(v: T | null | undefined, fmt: (v: T) => string): string {
  return v === null || v === undefined ? '—' : fmt(v)
}
