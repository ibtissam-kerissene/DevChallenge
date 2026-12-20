
const TOKEN_KEY = 'devchallenge_token'

export class ApiError extends Error {
  constructor(message, { status = 0, body = null, cause } = {}) {
    super(message, cause === undefined ? undefined : { cause })
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

let onUnauthorized = () => {}
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn
}

async function request(method, path, body) {
  const headers = { Accept: 'application/json' }
  const token = tokenStore.get()
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let res
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch (cause) {
    throw new ApiError('Serveur injoignable. Vérifiez que le backend est démarré.', { cause })
  }

  let text
  try {
    text = await res.text()
  } catch (cause) {
    throw new ApiError(`Impossible de lire la réponse du serveur (${res.status})`, {
      status: res.status,
      cause,
    })
  }

  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { message: text }
    }
  }

  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized()
    const message =
      data?.message ||
      (typeof data === 'string' ? data : '') ||
      `Erreur ${res.status} sur ${method} /api${path}`
    throw new ApiError(message, { status: res.status, body: data })
  }
  return data
}

export const api = {
  get: (p) => request('GET', p),
  post: (p, b = {}) => request('POST', p, b),
  put: (p, b = {}) => request('PUT', p, b),
  del: (p) => request('DELETE', p),
}
