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
    useStore.getState().commitIfLatest(t, { dirty: true })
    expect(useStore.getState().dirty).toBe(true)
  })

  it('commitIfLatest silently drops stale writes', () => {
    const stale = useStore.getState().dispatch()
    useStore.getState().dispatch() // newer ticket issued
    useStore.getState().commitIfLatest(stale, { dirty: true })
    expect(useStore.getState().dirty).not.toBe(true)
  })
})
