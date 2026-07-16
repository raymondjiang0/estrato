export const DRIVER_META: Record<string, { name: string; lo: string; hi: string }> = {
  china:   { name: 'China export policy',       lo: 'Loosening',   hi: 'Tightening' },
  demand:  { name: 'EV / anode demand',         lo: 'Weak',        hi: 'Strong' },
  supply:  { name: 'Ex-China new supply',       lo: 'Delayed',     hi: 'Flood' },
  silicon: { name: 'Silicon-anode uptake',      lo: 'Slow',        hi: 'Fast' },
  tariff:  { name: 'US tariff / friend-shore',  lo: 'Repealed',    hi: 'Escalated' },
  flake:   { name: 'Coarse-flake capture',      lo: 'Fines-heavy', hi: 'Coarse-optimized' },
}
