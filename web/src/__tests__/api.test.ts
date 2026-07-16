import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { postForecast } from '../lib/api'

describe('api client', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('propagates AbortSignal to fetch', async () => {
    const fetchMock = (global.fetch as ReturnType<typeof vi.fn>)
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({}) } as Response)
    const controller = new AbortController()
    await postForecast({}, controller.signal)
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/forecast'),
      expect.objectContaining({ signal: controller.signal }),
    )
  })

  it('rejects on non-ok response', async () => {
    const fetchMock = (global.fetch as ReturnType<typeof vi.fn>)
    fetchMock.mockResolvedValue({ ok: false, status: 500, text: async () => 'boom' } as Response)
    await expect(postForecast({})).rejects.toThrow(/500/)
  })
})
