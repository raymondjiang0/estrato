const BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:8000'

async function post<TReq, TRes>(path: string, body: TReq, signal?: AbortSignal): Promise<TRes> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  })
  if (!res.ok) throw new Error(`${path} ${res.status}: ${await res.text()}`)
  return res.json() as Promise<TRes>
}

async function get<TRes>(path: string, signal?: AbortSignal): Promise<TRes> {
  const res = await fetch(`${BASE}${path}`, { signal })
  if (!res.ok) throw new Error(`${path} ${res.status}`)
  return res.json() as Promise<TRes>
}

export const postForecast = <TRes>(body: unknown, signal?: AbortSignal) => post<unknown, TRes>('/api/forecast', body, signal)
export const postAllocate = <TRes>(body: unknown, signal?: AbortSignal) => post<unknown, TRes>('/api/allocate', body, signal)
export const postRun = <TRes>(body: unknown, signal?: AbortSignal) => post<unknown, TRes>('/api/run', body, signal)
export const listScenarios = <TRes>(signal?: AbortSignal) => get<TRes>('/api/scenarios', signal)
export const getScenario = <TRes>(id: string, signal?: AbortSignal) => get<TRes>(`/api/scenarios/${id}`, signal)
export const saveScenario = <TRes>(body: unknown, signal?: AbortSignal) => post<unknown, TRes>('/api/scenarios', body, signal)
