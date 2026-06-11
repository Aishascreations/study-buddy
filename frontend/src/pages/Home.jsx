import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SpotCard from '../components/SpotCard'

const API = 'http://localhost:3001/api'

export default function Home() {
  const [search, setSearch] = useState('')
  const [results, setResults] = useState([])
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSearch() {
    if (!search.trim()) { navigate('/spots'); return }
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const headers = token ? { Authorization: `Bearer ${token}` } : {}
      const res = await fetch(
        `${API}/spots?search=${encodeURIComponent(search)}`,
        { headers }
      )
      const data = await res.json()
      setResults(data)
      setSearched(true)
    } catch {}
    setLoading(false)
  }

  return (
    <div style={{ margin: '-2rem', marginBottom: '0' }}>
      {/* Hero */}
      <div className="hero">
        <h1>Find Your Perfect Study Spot in Istanbul 📚</h1>
        <p>Discover libraries, cafes and co-working spaces rated by students</p>
        <div className="hero-search">
          <input
            placeholder="search by name or neighbourhood..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
          />
          <button onClick={handleSearch}>Search</button>
        </div>
      </div>

      <div style={{ padding: '2rem' }}>
        {/* Search results */}
        {searched && (
          <div>
            <div className="page-header">
              <div>
                <h2 className="page-title">Search Results</h2>
                <p className="page-sub">{results.length} spots found for "{search}"</p>
              </div>
              <button className="btn btn-secondary" onClick={() => { setSearched(false); setSearch('') }}>
                Clear
              </button>
            </div>
            {loading ? (
              <div className="empty-state"><p>Searching...</p></div>
            ) : results.length === 0 ? (
              <div className="empty-state">
                <div className="icon">🔍</div>
                <p>No spots found. Try a different search.</p>
              </div>
            ) : (
              <div className="spots-grid">
                {results.map(spot => <SpotCard key={spot.id} spot={spot} />)}
              </div>
            )}
          </div>
        )}

        {/* Feature cards */}
        {!searched && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '2rem' }}>
              {[
                { icon: '📚', title: 'Libraries', desc: 'Quiet spaces for deep focus', type: 'library' },
                { icon: '☕', title: 'Cafes', desc: 'Coffee and WiFi all day', type: 'cafe' },
                { icon: '💻', title: 'Co-working', desc: 'Professional study spaces', type: 'coworking' },
                { icon: '✨', title: 'AI Recommendations', desc: 'Get personalised suggestions', ai: true },
              ].map(item => (
                <div
                  key={item.title}
                  className="card"
                  style={{ cursor: 'pointer' }}
                  onClick={() => item.ai ? navigate('/ai') : navigate(`/spots?type=${item.type}`)}
                >
                  <div className="card-body" style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                    <div style={{ fontSize: '40px', marginBottom: '12px' }}>{item.icon}</div>
                    <div className="card-title">{item.title}</div>
                    <div className="card-sub">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
              <button className="btn btn-primary btn-lg" onClick={() => navigate('/spots')}>
                Browse All Spots →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}