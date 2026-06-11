import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:3001/api'
const token = () => localStorage.getItem('token')

function Stars({ rating }) {
  return (
    <div className="stars">
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} style={{
          fontSize: '14px',
          color: i <= Math.round(rating) ? '#f6ad55' : '#e2e8f0'
        }}>★</span>
      ))}
    </div>
  )
}

function typeEmoji(type) {
  const map = { library: '📚', cafe: '☕', coworking: '💻' }
  return map[type] || '📍'
}

export default function SpotCard({ spot, onSaveToggle }) {
  const navigate = useNavigate()

  async function toggleSave(e) {
    e.stopPropagation()
    if (!token()) { navigate('/auth'); return }
    try {
      if (spot.is_saved) {
        await fetch(`${API}/saved/${spot.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token()}` },
        })
      } else {
        await fetch(`${API}/saved`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token()}`,
          },
          body: JSON.stringify({ spot_id: spot.id }),
        })
      }
      if (onSaveToggle) onSaveToggle()
    } catch {}
  }

  return (
    <div className="card" onClick={() => navigate(`/spots/${spot.id}`)}>
      <div className="card-img">
        {spot.image_url
          ? <img src={spot.image_url} alt={spot.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={e => { e.target.style.display = 'none' }} />
          : typeEmoji(spot.type)}
      </div>
      <div className="card-body">
        <div className="card-title">{spot.name}</div>
        <div className="card-sub">📍 {spot.neighbourhood}</div>
        <div className="card-badges">
          <span className={`badge badge-${spot.type}`}>{spot.type}</span>
          <span className={`badge badge-${spot.price_range}`}>{spot.price_range}</span>
          {spot.wifi && <span className="badge" style={{ background: '#ebf8ff', color: '#3182ce' }}>📶 WiFi</span>}
          {spot.quiet_level === 'very quiet' && <span className="badge badge-quiet">🤫 Very Quiet</span>}
        </div>
        <div className="card-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Stars rating={spot.avg_rating} />
            <span style={{ fontSize: '13px', color: 'var(--text3)' }}>
              ({spot.review_count})
            </span>
          </div>
          <button
            onClick={toggleSave}
            style={{
              background: 'none', border: 'none',
              fontSize: '20px', cursor: 'pointer',
              opacity: spot.is_saved ? 1 : 0.4,
            }}
          >
            {spot.is_saved ? '🔖' : '🔖'}
          </button>
        </div>
      </div>
    </div>
  )
}

export { Stars, typeEmoji }