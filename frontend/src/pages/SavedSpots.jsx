import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import SpotCard from '../components/SpotCard'

const API = 'http://localhost:3001/api'
const token = () => localStorage.getItem('token')

export default function SavedSpots() {
  const [spots, setSpots] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => { loadSaved() }, [])

  async function loadSaved() {
    setLoading(true)
    try {
      const res = await fetch(`${API}/saved`, {
        headers: { Authorization: `Bearer ${token()}` },
      })
      const data = await res.json()
      setSpots(data.map(s => ({ ...s, is_saved: true })))
    } catch {}
    setLoading(false)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Saved Spots</h1>
          <p className="page-sub">{spots.length} spot{spots.length !== 1 ? 's' : ''} saved</p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate('/spots')}>
          Browse All Spots
        </button>
      </div>

      {loading ? (
        <div className="empty-state"><p>Loading...</p></div>
      ) : spots.length === 0 ? (
        <div className="empty-state">
          <div className="icon">🔖</div>
          <p>No saved spots yet — browse spots and click the bookmark to save them!</p>
          <button className="btn btn-primary" onClick={() => navigate('/spots')}
            style={{ marginTop: '1rem' }}>
            Browse Spots
          </button>
        </div>
      ) : (
        <div className="spots-grid">
          {spots.map(spot => (
            <SpotCard key={spot.id} spot={spot} onSaveToggle={loadSaved} />
          ))}
        </div>
      )}
    </div>
  )
}