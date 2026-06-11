import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Spots from './pages/Spots'
import SpotDetail from './pages/SpotDetail'
import AddSpot from './pages/AddSpot'
import AIRecommend from './pages/AIRecommend'
import SavedSpots from './pages/SavedSpots'
import Auth from './pages/Auth'

function PrivateRoute({ children }) {
  return localStorage.getItem('token') ? children : <Navigate to="/auth" />
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Navbar />
        <main className="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/spots" element={<Spots />} />
            <Route path="/spots/:id" element={<SpotDetail />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/add-spot" element={<PrivateRoute><AddSpot /></PrivateRoute>} />
            <Route path="/ai" element={<PrivateRoute><AIRecommend /></PrivateRoute>} />
            <Route path="/saved" element={<PrivateRoute><SavedSpots /></PrivateRoute>} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}