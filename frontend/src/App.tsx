import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ScrollToTop } from './components/ScrollToTop'
import { useAuthStore } from './store/authStore'
import { useWishlistStore } from './store/wishlistStore'
import { Toaster } from 'sonner'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import VerifyCode from './pages/VerifyCode'
import ResetPassword from './pages/ResetPassword'
import AdminDashboard from './pages/AdminDashboard'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import AdminProductManagement from './pages/AdminProductManagement'
import AdminCategoryManagement from './pages/AdminCategoryManagement'
import AdminUserManagement from './pages/AdminUserManagement'
import CheckoutAddress from './pages/checkout/CheckoutAddress'
import CheckoutDelivery from './pages/checkout/CheckoutDelivery'
import CheckoutPayment from './pages/checkout/CheckoutPayment'
import CheckoutReview from './pages/checkout/CheckoutReview'
import CheckoutLayout from './components/layout/CheckoutLayout'
import OrderConfirmation from './pages/OrderConfirmation'
import AccountLayout from './components/layout/AccountLayout'
import AccountHub from './pages/account/AccountHub'
import AccountProfile from './pages/account/AccountProfile'
import AddressBook from './pages/account/AddressBook'
import MyOrders from './pages/account/MyOrders'
import OrderDetail from './pages/account/OrderDetail'
import Wishlist from './pages/Wishlist'
import { LegacyOrderRedirect } from './components/LegacyOrderRedirect'
import AdminOrderDetails from './pages/AdminOrderDetails'
import AdminOrders from './pages/AdminOrders'
import ProtectedRoute from './components/ProtectedRoute'
import GuestRoute from './components/GuestRoute'
import ComponentPreview from './pages/ComponentPreview'
import MainLayout from './components/layout/MainLayout'

function App() {
  // A session restored from storage: load its saved wishlist once.
  useEffect(() => {
    if (useAuthStore.getState().isAuthenticated) useWishlistStore.getState().sync().catch(() => undefined)
  }, [])

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {import.meta.env.DEV && <Route path="/dev/components" element={<ComponentPreview />} />}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-code" element={<VerifyCode />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>
        <Route
          element={
            <ProtectedRoute>
              <CheckoutLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/checkout" element={<Navigate to="/checkout/address" replace />} />
          <Route path="/checkout/address" element={<CheckoutAddress />} />
          <Route path="/checkout/delivery" element={<CheckoutDelivery />} />
          <Route path="/checkout/payment" element={<CheckoutPayment />} />
          <Route path="/checkout/review" element={<CheckoutReview />} />
        </Route>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route
            element={
              <ProtectedRoute>
                <AccountLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/account" element={<AccountHub />} />
            <Route path="/account/profile" element={<AccountProfile />} />
            <Route path="/account/orders" element={<MyOrders />} />
            <Route path="/account/orders/:id" element={<OrderDetail />} />
            <Route path="/account/addresses" element={<AddressBook />} />
          </Route>
          {/* Old paths */}
          <Route path="/profile" element={<Navigate to="/account/profile" replace />} />
          <Route path="/orders" element={<Navigate to="/account/orders" replace />} />
          <Route path="/orders/:id" element={<LegacyOrderRedirect />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminProductManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminCategoryManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminUserManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/order-confirmation/:id"
            element={
              <ProtectedRoute>
                <OrderConfirmation />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminOrders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/orders/:id"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminOrderDetails />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
      <Toaster position="top-right" richColors closeButton />
    </BrowserRouter>
  )
}

export default App
