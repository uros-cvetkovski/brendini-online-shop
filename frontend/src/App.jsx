import { Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import HomePage from './pages/HomePage.jsx'
import ShopPage from './pages/ShopPage.jsx'
import ProductPage from './pages/ProductPage.jsx'
import CartPage from './pages/CartPage.jsx'
import CheckoutPage from './pages/CheckoutPage.jsx'
import OrderPage from './pages/OrderPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import AdminLayout from './admin/AdminLayout.jsx'
import AdminProductsPage from './admin/AdminProductsPage.jsx'
import AdminProductPage from './admin/AdminProductPage.jsx'
import AdminOrdersPage from './admin/AdminOrdersPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="shop" element={<ShopPage />} />
        <Route path="shop/:category" element={<ShopPage />} />
        <Route path="product/:slug" element={<ProductPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="order/:id" element={<OrderPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Admin panel: its own layout, without the shop header and footer */}
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<AdminProductsPage />} />
        <Route path="products/new" element={<AdminProductPage />} />
        <Route path="products/:id" element={<AdminProductPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
      </Route>
    </Routes>
  )
}
