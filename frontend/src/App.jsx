import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { SlotsPage } from './pages/SlotsPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { MyBookingsPage } from './pages/MyBookingsPage'

export default function App() {
  return (

    
    <Layout>
      <Routes>
        <Route path="/" element={<SlotsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/my-bookings" element={<MyBookingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
