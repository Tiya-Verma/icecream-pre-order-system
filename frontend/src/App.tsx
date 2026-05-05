import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Navigation from './components/Navigation'
import Footer from './components/Footer'
import OrderBuilder from './pages/OrderBuilder'
import QueueDashboard from './pages/QueueDashboard'
import MenuPage from './pages/MenuPage'
import Landing from './pages/Landing'

/**
 * Scoops app shell — warm cream canvas, floating nav, editorial footer.
 *
 * No aurora, no glass, no animated background. The design language leans on
 * real PNG photography, Playfair Display serif headlines, and subtle motion
 * on page transitions (100ms fade — anything heavier distracts from the food).
 */
export default function App() {
  return (
    <BrowserRouter>
      <Navigation />
      <main className="relative z-10 max-w-6xl mx-auto px-6 pt-28 pb-12">
        <AnimatedRoutes />
      </main>
      <Footer />
    </BrowserRouter>
  )
}

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        <Routes location={location}>
          <Route path="/" element={<Landing />} />
          <Route path="/order" element={<OrderBuilder />} />
          <Route path="/queue" element={<QueueDashboard />} />
          <Route path="/menu" element={<MenuPage />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}
