import { beforeEach, describe, expect, it } from 'vitest'
import { useStore } from '../lib/store'

describe('store sequence guard', () => {
  beforeEach(() => {
    useStore.getState().reset()
  })

  it('increments seq on dispatch', () => {
    const t1 = useStore.getState().dispatch()
    const t2 = useStore.getState().dispatch()
    expect(t2).toBe(t1 + 1)
  })

  it('commitIfLatest applies patch when ticket is current', () => {
    const t = useStore.getState().dispatch()
    useStore.getState().commitIfLatest(t, { anchor: 1500 })
    expect(useStore.getState().draft.anchor).toBe(1500)
  })

  it('commitIfLatest silently drops stale writes', () => {
    const stale = useStore.getState().dispatch()
    useStore.getState().dispatch() // newer ticket issued
    useStore.getState().commitIfLatest(stale, { anchor: 9999 })
    expect(useStore.getState().draft.anchor).not.toBe(9999)
  })
})
