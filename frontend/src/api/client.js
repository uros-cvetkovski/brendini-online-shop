// Base address of the Azure Functions API.
// Locally: `func start` in backend/ → http://localhost:7071/api
// Online: set VITE_API_URL (e.g. https://<function-app>.azurewebsites.net/api) in frontend/.env
export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:7071/api').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(status, data) {
    super(data?.error ?? `HTTP ${status}`)
    this.status = status // 0 = no connection
    this.data = data ?? {}
  }
}

export async function apiFetch(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { Accept: 'application/json', ...options.headers },
    })
  } catch {
    throw new ApiError(0, { error: 'network' })
  }
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(response.status, data)
  return data
}
