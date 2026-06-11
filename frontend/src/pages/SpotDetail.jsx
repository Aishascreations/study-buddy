import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Stars, typeEmoji } from '../components/SpotCard'

const API = 'http://localhost:3001/api'
const token = () => localStorage.getItem('token')

export default function SpotDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [spot, setSpot] = useState(null)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [summary, setSummary] = useState('')
  const [summaryLoading, setSummaryLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState('')
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  useEffect(() => { loadSpot() }, [id])

  async function loadSpot() {
    try {
      const headers = token() ? { Authorization: `Bearer ${token()}` } : {}
      const res = await fetch(`${API}/spots/${id}`, { headers })
      const data = await res.json()
      setSpot(data)
    } catch {}
  }

  async function toggleSave() {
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
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
          body: JSON.stringify({ spot_id: spot.id }),
        })
      }
      loadSpot()
    } catch {}
  }

  async function submitReview() {
    if (!token()) { navigate('/auth'); return }
    if (!rating) { showToast('Please select a rating'); return }
    setSubmitting(true)
    try {
      const res = await fetch(`${API}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ spot_id: id, rating, comment }),
      })
      if (res.ok) {
        setRating(0)
        setComment('')
        loadSpot()
        showToast('Review submitted!')
      }
    } catch {}
    setSubmitting(false)
  }

  async function getSummary() {
    setSummaryLoading(true)
    try {
      const res = await fetch(`${API}/ai/summarize/${id}`, {
        headers: token() ? { Authorization: `Bearer ${token()}` } : {},
      })
      const data = await res.json()
      setSummary(data.summary)
    } catch {}
    setSummaryLoading(false)
  }

  function showToast(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  function fmtDate(iso) {
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  }

  if (!spot) return <div className="empty-state"><p>Loading...</p></div>

  return (
    <div>
      <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)}
        style={{ marginBottom: '1rem' }}>
        ← Back
      </button>

      {/* Hero image */}
      <div className="detail-hero">
        {spot.image_url
          ? <img src={spot.image_url} alt={spot.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '14px' }}
              onError={e => { e.target.style.display = 'none' }} />
          : typeEmoji(spot.type)}
      </div>

      <div className="detail-grid">
        {/* Left column */}
        <div>
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
              <h1 className="detail-title">{spot.name}</h1>
              <button onClick={toggleSave} style={{
                background: 'none', border: 'none', fontSize: '28px',
                cursor: 'pointer', opacity: spot.is_saved ? 1 : 0.4, flexShrink: 0,
              }}>
                🔖
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <Stars rating={spot.avg_rating} />
              <span style={{ fontSize: '14px', color: 'var(--text3)' }}>
                {parseFloat(spot.avg_rating || 0).toFixed(1)} ({spot.review_count} reviews)
              </span>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span className={`badge badge-${spot.type}`}>{spot.type}</span>
              <span className={`badge badge-${spot.price_range}`}>{spot.price_range}</span>
              <span className="badge" style={{ background: 'var(--bg3)', color: 'var(--text2)' }}>
                📍 {spot.neighbourhood}
              </span>
            </div>
          </div>

          {spot.description && (
            <div className="section">
              <div className="section-title">About</div>
              <p style={{ fontSize: '15px', color: 'var(--text2)', lineHeight: 1.7 }}>
                {spot.description}
              </p>
            </div>
          )}

          {/* Reviews */}
          <div className="section">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div className="section-title" style={{ margin: 0 }}>Reviews</div>
              {spot.reviews?.length > 0 && (
                <button className="btn btn-secondary btn-sm" onClick={getSummary} disabled={summaryLoading}>
                  {summaryLoading ? 'Summarising...' : '✨ AI Summary'}
                </button>
              )}
            </div>

            {summary && (
              <div className="ai-card" style={{ marginBottom: '1rem' }}>
                <div className="ai-card-title">AI Review Summary</div>
                <div className="ai-card-reason">{summary}</div>
              </div>
            )}

            {token() && (
              <div style={{ marginBottom: '1.5rem', padding: '16px', background: 'var(--bg)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '10px' }}>Leave a review</div>
                <div style={{ display: 'flex', gap: '4px', marginBottom: '10px' }}>
                  {[1,2,3,4,5].map(i => (
                    <span key={i} onClick={() => setRating(i)}
                      style={{ fontSize: '24px', cursor: 'pointer', color: i <= rating ? '#f6ad55' : '#e2e8f0' }}>
                      ★
                    </span>
                  ))}
                </div>
                <textarea
                  placeholder="share your experience..."
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '14px', resize: 'vertical', minHeight: '80px', fontFamily: 'inherit', outline: 'none' }}
                />
                <button className="btn btn-primary btn-sm" onClick={submitReview}
                  disabled={submitting} style={{ marginTop: '10px' }}>
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            )}

            {spot.reviews?.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem' }}>
                <p>No reviews yet — be the first!</p>
              </div>
            ) : (
              spot.reviews?.map(r => (
                <div key={r.id} className="review-card">
                  <div className="review-header">
                    <div>
                      <span className="review-author">{r.user_name}</span>
                      <div style={{ display: 'flex', gap: '2px', marginTop: '2px' }}>
                        {[1,2,3,4,5].map(i => (
                          <span key={i} style={{ fontSize: '12px', color: i <= r.rating ? '#f6ad55' : '#e2e8f0' }}>★</span>
                        ))}
                      </div>
                    </div>
                    <span className="review-date">{fmtDate(r.created_at)}</span>
                  </div>
                  {r.comment && <p className="review-comment">{r.comment}</p>}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right column */}
        <div>
          <div className="section">
            <div className="section-title">Amenities</div>
            <div className="amenity-grid">
              {[
                { label: 'WiFi', value: spot.wifi, icon: '📶' },
                { label: 'Power Outlets', value: spot.power_outlets, icon: '🔌' },
                { label: 'Food Available', value: spot.food_available, icon: '🍽' },
                { label: 'Quiet Level', value: spot.quiet_level, icon: '🤫', text: true },
              ].map(a => (
                <div key={a.label} className="amenity-item" style={{
                  opacity: a.text ? 1 : (a.value ? 1 : 0.4)
                }}>
                  <span>{a.icon}</span>
                  <span>{a.text ? `${a.label}: ${a.value}` : a.label}</span>
                  {!a.text && <span>{a.value ? '✓' : '✗'}</span>}
                </div>
              ))}
            </div>
          </div>

          {spot.opening_hours && (
            <div className="section">
              <div className="section-title">Opening Hours</div>
              <p style={{ fontSize: '15px', color: 'var(--text2)' }}>🕐 {spot.opening_hours}</p>
            </div>
          )}

          {spot.address && (
            <div className="section">
              <div className="section-title">Address</div>
              <p style={{ fontSize: '15px', color: 'var(--text2)' }}>📍 {spot.address}</p>
            </div>
          )}

          <div className="section">
            <div className="section-title">Price Range</div>
            <span className={`badge badge-${spot.price_range}`} style={{ fontSize: '14px', padding: '6px 14px' }}>
              {spot.price_range === 'free' ? '🆓 Free' : '💰 Paid'}
            </span>
          </div>
        </div>
      </div>

      {toast && (
        <div className="toast show">{toast}</div>
      )}
    </div>
  )
}