import { create } from 'zustand'

export interface DriverDraft {
  id: string
  s: number
  atHi: number
  atLo: number
  sigma: number
}

export interface ZoneDraft {
  id: string
  name: string
  aisc: number
  capex: number
  rate_tpm: number
  plant_cap_tpm: number
}

export interface ParamsDraft {
  hurdle: number
  disc: number
  horizon: number
  royalty: number
}

export interface Draft {
  anchor: number
  drivers: DriverDraft[]
  zones: ZoneDraft[]
  params: ParamsDraft
  active_scenario_id: string
}

const EMPTY_DRAFT: Draft = {
  anchor: 1300,
  drivers: [],
  zones: [],
  params: { hurdle: 15, disc: 5, horizon: 8, royalty: 2.5 },
  active_scenario_id: 'base',
}

interface StoreState {
  seq: number
  draft: Draft
  savedScenarioId: string | null
  dirty: boolean
  forecast: unknown | null
  allocation: unknown | null
  loading: boolean

  dispatch: () => number
  commitIfLatest: <T extends Partial<StoreState>>(ticket: number, patch: T) => void
  updateDriver: (id: string, patch: Partial<DriverDraft>) => void
  updateZone: (id: string, patch: Partial<ZoneDraft>) => void
  updateParams: (patch: Partial<ParamsDraft>) => void
  setAnchor: (v: number) => void
  hydrate: (draft: Draft, savedScenarioId: string | null) => void
  reset: () => void
}

export const useStore = create<StoreState>((set, get) => ({
  seq: 0,
  draft: EMPTY_DRAFT,
  savedScenarioId: null,
  dirty: false,
  forecast: null,
  allocation: null,
  loading: false,

  dispatch: () => {
    const next = get().seq + 1
    set({ seq: next })
    return next
  },

  commitIfLatest: (ticket, patch) => {
    if (ticket === get().seq) {
      set((s) => {
        const updates: Partial<StoreState> = {}
        for (const [key, value] of Object.entries(patch)) {
          if (key in s.draft) {
            updates.draft = { ...s.draft, [key]: value }
          } else {
            updates[key as keyof StoreState] = value as never
          }
        }
        return updates
      })
    }
  },

  updateDriver: (id, patch) =>
    set((s) => ({
      draft: { ...s.draft, drivers: s.draft.drivers.map((d) => (d.id === id ? { ...d, ...patch } : d)) },
      dirty: true,
    })),

  updateZone: (id, patch) =>
    set((s) => ({
      draft: { ...s.draft, zones: s.draft.zones.map((z) => (z.id === id ? { ...z, ...patch } : z)) },
      dirty: true,
    })),

  updateParams: (patch) => set((s) => ({ draft: { ...s.draft, params: { ...s.draft.params, ...patch } }, dirty: true })),

  setAnchor: (v) => set((s) => ({ draft: { ...s.draft, anchor: v }, dirty: true })),

  hydrate: (draft, savedScenarioId) =>
    set({ draft, savedScenarioId, dirty: false, forecast: null, allocation: null }),

  reset: () => set({ seq: 0, draft: EMPTY_DRAFT, savedScenarioId: null, dirty: false, forecast: null, allocation: null, loading: false }),
}))
