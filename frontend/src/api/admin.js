import { API_URL, ApiError, apiFetch } from './client.js'

// Admin API (/api/manage/...). Until Auth0 (phase 6) the admin logs in with the admin key,
// which is kept for this browser tab only (sessionStorage) and sent in the X-Admin-Key header.
const KEY = 'brendini.adminKey'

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

function adminFetch(path, { body, ...options } = {}) {
  const headers = { 'X-Admin-Key': getAdminKey(), ...options.headers }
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
      headers: { 'X-Admin-Key': getAdminKey() },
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
  uploadImage: (productColorId, file) =>
    apiFetch(`/manage/product-colors/${productColorId}/images`, {
      method: 'POST',
      headers: { 'X-Admin-Key': getAdminKey(), 'Content-Type': file.type },
      body: file,
    }),
  deleteImage: (imageId) => adminFetch(`/images/${imageId}`, { method: 'DELETE' }),
  makeImageFirst: (imageId) => adminFetch(`/images/${imageId}/first`, { method: 'POST' }),

  orders: (status) => adminFetch(`/orders${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  setOrderStatus: (id, status) => adminFetch(`/orders/${id}`, { method: 'PUT', body: { status } }),
}
