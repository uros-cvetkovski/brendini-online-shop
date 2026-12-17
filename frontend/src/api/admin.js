import { API_URL, ApiError, apiFetch } from './client.js'
import { AUTH0_ENABLED } from '../config/auth.js'

// Admin API (/api/manage/...). Every request proves who the caller is:
// - with Auth0: "Authorization: Bearer <access token>" (the token comes from the Auth0 SDK),
// - without Auth0 (local development): the admin key in the X-Admin-Key header, kept for this
//   browser tab only (sessionStorage).
const KEY = 'brendini.adminKey'

let tokenGetter = null

// AdminLayout passes the Auth0 SDK's getAccessTokenSilently here after login (null after logout).
export function setTokenGetter(getter) {
  tokenGetter = getter
}

async function authHeaders() {
  if (!tokenGetter) {
    if (AUTH0_ENABLED) throw new ApiError(401, { error: 'loginRequired' }) // not logged in yet
    return { 'X-Admin-Key': getAdminKey() }
  }
  let token
  try {
    token = await tokenGetter()
  } catch {
    throw new ApiError(401, { error: 'loginRequired' }) // session expired -> log in again
  }
  return { Authorization: `Bearer ${token}` }
}

export function getAdminKey() {
  try {
    return sessionStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}

export function setAdminKey(value) {
  try {
    if (value) sessionStorage.setItem(KEY, value)
    else sessionStorage.removeItem(KEY)
  } catch {
    // private mode — the key then lives only until the page is reloaded
  }
}

async function adminFetch(path, { body, ...options } = {}) {
  const headers = { ...(await authHeaders()), ...options.headers }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  return apiFetch(`/manage${path}`, {
    ...options,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

export const admin = {
  check: () => adminFetch('/check'),
  meta: () => adminFetch('/meta'),

  products: () => adminFetch('/products'),
  product: (id) => adminFetch(`/products/${id}`),
  createProduct: (data) => adminFetch('/products', { method: 'POST', body: data }),
  updateProduct: (id, data) => adminFetch(`/products/${id}`, { method: 'PUT', body: data }),
  deleteProduct: async (id) => {
    // 204 No Content has no JSON body
    const response = await fetch(`${API_URL}/manage/products/${id}`, {
      method: 'DELETE',
      headers: await authHeaders(),
    }).catch(() => {
      throw new ApiError(0, { error: 'network' })
    })
    if (!response.ok) throw new ApiError(response.status, await response.json().catch(() => null))
  },

  addColor: (productId, colorId) =>
    adminFetch(`/products/${productId}/colors`, { method: 'POST', body: { colorId } }),
  removeColor: (productColorId) => adminFetch(`/product-colors/${productColorId}`, { method: 'DELETE' }),
  setVariants: (productColorId, variants) =>
    adminFetch(`/product-colors/${productColorId}/variants`, { method: 'PUT', body: { variants } }),

  // The file is sent as the request body (no form), with its own Content-Type.
  uploadImage: async (productColorId, file) =>
    apiFetch(`/manage/product-colors/${productColorId}/images`, {
      method: 'POST',
      headers: { ...(await authHeaders()), 'Content-Type': file.type },
      body: file,
    }),
  deleteImage: (imageId) => adminFetch(`/images/${imageId}`, { method: 'DELETE' }),
  makeImageFirst: (imageId) => adminFetch(`/images/${imageId}/first`, { method: 'POST' }),

  orders: (status) => adminFetch(`/orders${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  setOrderStatus: (id, status) => adminFetch(`/orders/${id}`, { method: 'PUT', body: { status } }),
}
