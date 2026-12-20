import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { ProductsProvider } from './context/ProductsContext'
import { OrdersProvider } from './context/OrdersContext'
import { AuthProvider } from './context/AuthContext'
import { ShippingConfigProvider } from './context/ShippingConfigContext'
import { StoreConfigProvider } from './context/StoreConfigContext'
import { CategoriesProvider } from './context/CategoriesContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import WhatsAppButton from './components/WhatsAppButton'
import Home from './pages/Home'
import Contactos from './pages/Contactos'
import SobreNosotros from './pages/SobreNosotros'
import Checkout from './pages/Checkout'
import ProductDetail from './pages/ProductDetail'
import OrderConfirmation from './pages/OrderConfirmation'
import OrderTracking from './pages/OrderTracking'
import PolicyPage from './pages/PolicyPage'
import PaymentInstructions from './pages/PaymentInstructions'
import NotFound from './pages/NotFound'

// El panel admin se carga bajo demanda (code-splitting): los visitantes
// de la tienda nunca descargan este código.
const AdminLayout = lazy(() => import('./admin/AdminLayout'))
const Login = lazy(() => import('./admin/Login'))
const Dashboard = lazy(() => import('./admin/Dashboard'))
const ProductList = lazy(() => import('./admin/ProductList'))
const CategoryList = lazy(() => import('./admin/CategoryList'))
const OrderList = lazy(() => import('./admin/OrderList'))
const OrderDetail = lazy(() => import('./admin/OrderDetail'))
const ShippingSettings = lazy(() => import('./admin/ShippingSettings'))
const StoreSettings = lazy(() => import('./admin/StoreSettings'))
const PaymentSettings = lazy(() => import('./admin/PaymentSettings'))

function StoreLayout({ children }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
      <WhatsAppButton />
    </>
  )
}

function App() {
  return (
    <AuthProvider>
      <CategoriesProvider>
          <ProductsProvider>
            <OrdersProvider>
              <ShippingConfigProvider>
                <StoreConfigProvider>
                  <CartProvider>
                    <ScrollToTop />
                    <Suspense fallback={<div className="route-loading">Cargando…</div>}>
                      <Routes>
                        <Route path="/" element={<StoreLayout><Home /></StoreLayout>} />
                        <Route path="/contactos" element={<StoreLayout><Contactos /></StoreLayout>} />
                        <Route path="/sobre-nosotros" element={<StoreLayout><SobreNosotros /></StoreLayout>} />
                        <Route path="/checkout" element={<StoreLayout><Checkout /></StoreLayout>} />
                        <Route path="/producto/:id" element={<StoreLayout><ProductDetail /></StoreLayout>} />
                        <Route path="/pedido-confirmado" element={<StoreLayout><OrderConfirmation /></StoreLayout>} />
                        <Route path="/pago-instrucciones" element={<StoreLayout><PaymentInstructions /></StoreLayout>} />
                        <Route path="/seguimiento" element={<StoreLayout><OrderTracking /></StoreLayout>} />
                        <Route path="/politicas/:slug" element={<StoreLayout><PolicyPage /></StoreLayout>} />

                        <Route path="/admin/login" element={<Login />} />
                        <Route path="/admin" element={<AdminLayout />}>
                          <Route index element={<Dashboard />} />
                          <Route path="productos" element={<ProductList />} />
                          <Route path="categorias" element={<CategoryList />} />
                          <Route path="pedidos" element={<OrderList />} />
                          <Route path="pedidos/:id" element={<OrderDetail />} />
                          <Route path="envio" element={<ShippingSettings />} />
                          <Route path="pagos" element={<PaymentSettings />} />
                          <Route path="tienda" element={<StoreSettings />} />
                        </Route>

                        <Route path="*" element={<StoreLayout><NotFound /></StoreLayout>} />
                      </Routes>
                    </Suspense>
                  </CartProvider>
                </StoreConfigProvider>
              </ShippingConfigProvider>
            </OrdersProvider>
          </ProductsProvider>
      </CategoriesProvider>
    </AuthProvider>
  )
}

export default App
