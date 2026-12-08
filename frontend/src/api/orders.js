import { apiFetch } from './client.js'

// Sends the checkout to the Azure Function (POST /api/orders). The server takes only
// slug / colour / size / quantity, looks the prices up in the database, checks and lowers
// the stock and saves the order. Returns the saved order.
export async function createOrder(payload) {
  const body = JSON.stringify(payload, null, 2)
  console.log('POST /api/orders — request body:\n' + body)

  return apiFetch('/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  })
}

// GET /api/orders/{id} — order confirmation. Returns null if the order does not exist.
export async function getOrder(id) {
  try {
    return await apiFetch(`/orders/${encodeURIComponent(id)}`)
  } catch (error) {
    if (error.status === 404) return null
    throw error
  }
}
