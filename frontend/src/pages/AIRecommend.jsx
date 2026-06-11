import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:3001/api'
const token = () => localStorage.getItem('token')

export default function AIRecommend() {
  const [preferences, setPreferences] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const suggestions = [
    'I need a very quiet place with fast WiFi for coding',
    'Looking for a cafe with food and coffee near Kadıköy',
    'Free library with power outlets for all day studying',
    'Cozy quiet spot for reading, no food needed',
  ]

  async function getRecommendations() {
    if (!preferences.trim()) { setError('Tell me what you need!'); return }
    setError('')
    setResults(null)
    setLoading(true)
    try {
      const res = await fetch(`${API}/ai/recommend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify({ preferences }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      setResults(data.recommendations)
    } catch { setError('Failed to get recommendations. Is the server running?') }
    setLoading(false)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">✨ AI Study Spot Finder</h1>
          <p className="page-sub">tell Claude what you need and get personalised recommendations</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start' }}>

        {/* Input */}
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.5rem' }}>
          <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '1rem' }}>
            What are you looking for?
          </div>

          <textarea
            placeholder="e.g. I need a quiet place with fast WiFi and power outlets near Kadıköy for coding all day..."
            value={preferences}
            onChange={e => setPreferences(e.target.value)}
            style={{
              width: '100%', padding: '12px', border: '1px solid #e2e8f0',
              borderRadius: '10px', fontSize: '14px', minHeight: '120px',
              resize: 'vertical', fontFamily: 'inherit', outline: 'none',
              lineHeight: '1.6',
            }}
          />

          <div style={{ marginTop: '12px', marginBottom: '16px' }}>
            <div style={{ fontSize: '12px', color: 'var(--text3)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Quick suggestions
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {suggestions.map(s => (
                <button key={s} onClick={() => setPreferences(s)} style={{
                  background: 'var(--bg)', border: '1px solid var(--border)',
                  borderRadius: '8px', padding: '8px 12px', fontSize: '13px',
                  color: 'var(--text2)', cursor: 'pointer', textAlign: 'left',
                  transition: 'all 0.1s',
                }}
                  onMouseEnter={e => e.target.style.borderColor = 'var(--accent)'}
                  onMouseLeave={e => e.target.style.borderColor = 'var(--border)'}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {error && <div className="form-error" style={{ marginBottom: '12px' }}>{error}</div>}

          <button
            className="btn btn-primary"
            onClick={getRecommendations}
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', padding: '12px', opacity: loading ? 0.7 : 1 }}
          >
            {loading ? 'Claude is thinking...' : '✨ Find My Perfect Spot'}
          </button>

          <div style={{
            marginTop: '1rem', padding: '12px', background: 'var(--accent-light)',
            borderRadius: '10px', fontSize: '13px', color: 'var(--accent)', lineHeight: 1.6,
          }}>
            Powered by Claude AI — recommendations are based on real spots in our database.
          </div>
        </div>

        {/* Results */}
        <div>
          {!results && !loading && (
            <div className="empty-state" style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: '14px', padding: '3rem' }}>
              <div className="icon">✨</div>
              <p>Your personalised recommendations will appear here</p>
            </div>
          )}

          {loading && (
            <div className="empty-state" style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: '14px', padding: '3rem' }}>
              <div className="icon">🤔</div>
              <p>Claude is finding the best spots for you...</p>
            </div>
          )}

          {results && (
            <div>
              <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '1rem', color: 'var(--text)' }}>
                Top picks for you
              </div>
              {results.map((r, i) => (
                <div key={i} className="ai-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent)', background: 'var(--accent-light)', padding: '2px 8px', borderRadius: '99px' }}>
                      #{i + 1}
                    </span>
                    <div className="ai-card-title" style={{ margin: 0 }}>{r.name}</div>
                  </div>
                  <div className="ai-card-reason">{r.reason}</div>
                  <div className="ai-card-tip">💡 {r.tip}</div>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => navigate('/spots')}
                    style={{ marginTop: '12px' }}
                  >
                    Find this spot →
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}