import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import SpotCard from '../components/SpotCard'

const API = 'http://localhost:3001/api'

export default function Spots() {
  const [spots, setSpots] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [neighbourhood, setNeighbourhood] = useState('')
  const [wifi, setWifi] = useState(false)
  const [priceRange, setPriceRange] = useState('')
  const [quietLevel, setQuietLevel] = useState('')
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    const t = searchParams.get('type')
    if (t) setType(t)
  }, [])

  useEffect(() => { loadSpots() }, [search, type, neighbourhood, wifi, priceRange, quietLevel])

  async function loadSpots() {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const headers = token ? { Authorization: `Bearer ${token}` } : {}
      let url = `${API}/spots?`
      if (search) url += `search=${encodeURIComponent(search)}&`
      if (type) url += `type=${type}&`
      if (neighbourhood) url += `neighbourhood=${encodeURIComponent(neighbourhood)}&`
      if (wifi) url += `wifi=true&`
      if (priceRange) url += `price_range=${priceRange}&`
      if (quietLevel) url += `quiet_level=${encodeURIComponent(quietLevel)}&`
      const res = await fetch(url, { headers })
      const data = await res.json()
      setSpots(data)
    } catch {}
    setLoading(false)
  }

  const neighbourhoods = ['Beyazıt', 'Taksim', 'Kadıköy', 'Galata', 'Nişantaşı', 'Bebek', 'Fatih', 'Beşiktaş']

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Study Spots</h1>
          <p className="page-sub">{spots.length} spots in Istanbul</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/add-spot')}>
          + Add Spot
        </button>
      </div>

      <div className="filter-bar">
        <input
          placeholder="search spots..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select value={type} onChange={e => setType(e.target.value)}>
          <option value="">all types</option>
          <option value="library">library</option>
          <option value="cafe">cafe</option>
          <option value="coworking">co-working</option>
        </select>
        <select value={neighbourhood} onChange={e => setNeighbourhood(e.target.value)}>
          <option value="">all neighbourhoods</option>
          {neighbourhoods.map(n => <option key={n} value={n}>{n}</option>)}
        </select>
        <select value={priceRange} onChange={e => setPriceRange(e.target.value)}>
          <option value="">any price</option>
          <option value="free">free</option>
          <option value="paid">paid</option>
        </select>
        <select value={quietLevel} onChange={e => setQuietLevel(e.target.value)}>
          <option value="">any noise level</option>
          <option value="very quiet">very quiet</option>
          <option value="quiet">quiet</option>
          <option value="moderate">moderate</option>
        </select>
        <label className="checkbox-item">
          <input type="checkbox" checked={wifi} onChange={e => setWifi(e.target.checked)} />
          WiFi only
        </label>
      </div>

      {loading ? (
        <div className="empty-state"><p>Loading spots...</p></div>
      ) : spots.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📍</div>
          <p>No spots found. Try different filters.</p>
        </div>
      ) : (
        <div className="spots-grid">
          {spots.map(spot => (
            <SpotCard key={spot.id} spot={spot} onSaveToggle={loadSpots} />
          ))}
        </div>
      )}
    </div>
  )
}