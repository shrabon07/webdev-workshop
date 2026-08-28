import { lazy, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import MeshBackground from './components/ui/MeshBackground'
import RequireAuth from './components/RequireAuth'
import RequireAdmin from './components/RequireAdmin'
import AdminLayout from './components/AdminLayout'
import { Spinner } from './components/ui/Button'

// --- Aggressive code-splitting: every page is its own async chunk ---
const Landing = lazy(() => import('./pages/Landing'))
const Services = lazy(() => import('./pages/Services'))
const CustomOrder = lazy(() => import('./pages/CustomOrder'))
const LiveChat = lazy(() => import('./pages/LiveChat'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const CustomerDashboard = lazy(() => import('./pages/CustomerDashboard'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const AdminServices = lazy(() => import('./pages/AdminServices'))
const AdminOrders = lazy(() => import('./pages/AdminOrders'))
const AdminChats = lazy(() => import('./pages/AdminChats'))
const AdminVerifications = lazy(() => import('./pages/AdminVerifications'))

// Cross-fade page transition shell
const Page = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
  >
    {children}
  </motion.div>
)

const Loading = () => (
  <div className="flex min-h-[55vh] items-center justify-center">
    <Spinner size="lg" />
  </div>
)

export default function App() {
  const location = useLocation()

  const wrap = (node) => (
    <Suspense fallback={<Loading />}>
      <Page>{node}</Page>
    </Suspense>
  )

  return (
    <div className="relative min-h-screen">
      <MeshBackground />
      <Navbar />
      <main className="relative z-10 mx-auto max-w-6xl px-4">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={wrap(<Landing />)} />
            <Route path="/services" element={wrap(<Services />)} />
            <Route path="/custom-order" element={wrap(<CustomOrder />)} />
            <Route path="/chat" element={<RequireAuth>{wrap(<LiveChat />)}</RequireAuth>} />
            <Route path="/login" element={wrap(<Login />)} />
            <Route path="/register" element={wrap(<Register />)} />
            <Route
              path="/dashboard"
              element={
                <RequireAuth>
                  {wrap(<CustomerDashboard />)}
                </RequireAuth>
              }
            />
            <Route
              path="/admin"
              element={
                <RequireAdmin>
                  {wrap(<AdminLayout />)}
                </RequireAdmin>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="services" element={<AdminServices />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="chats" element={<AdminChats />} />
              <Route path="verifications" element={<AdminVerifications />} />
            </Route>
            <Route path="*" element={wrap(<Landing />)} />
          </Routes>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  )
}
