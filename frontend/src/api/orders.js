// Order service used by the checkout.
// Phase 2: orders are saved in the browser (localStorage) so the whole flow works without a backend.
// Phase 4: the same functions will call the Azure Function API (POST /api/orders, GET /api/orders/{id})
// and the pages using them stay unchanged.

const STORAGE_KEY = 'brendini.orders'

function readAll() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

function makeOrderId() {
  const time = Date.now().toString(36).toUpperCase().slice(-5)
  const random = Math.random().toString(36).toUpperCase().slice(2, 5)
  return `BR-${time}${random}`
}

export async function createOrder(payload) {
  // Body of the request the checkout sends (POST /api/orders in Phase 4).
  const body = JSON.stringify(payload, null, 2)
  console.log('POST /api/orders — request body:\n' + body)

  const order = {
    id: makeOrderId(),
    status: 'new',
    createdAt: new Date().toISOString(),
    ...payload,
  }
  const all = readAll()
  all.push(order)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
  return order
}

export async function getOrder(id) {
  return readAll().find((o) => o.id === id) ?? null
}
