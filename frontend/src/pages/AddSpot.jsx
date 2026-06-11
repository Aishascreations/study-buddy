import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:3001/api'
const token = () => localStorage.getItem('token')

const field = {
  width: '100%', minWidth: 0,
  padding: '9px 12px',
  border: '1px solid #e2e8f0',
  borderRadius: '10px',
  fontSize: '14px',
  color: '#1a202c',
  background: '#fff',
  outline: 'none',
  fontFamily: 'inherit',
  boxSizing: 'border-box',
}

const label = {
  display: 'block',
  fontSize: '12px',
  fontWeight: '600',
  color: '#4a5568',
  marginBottom: '5px',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
}

export default function AddSpot() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '', type: 'library', neighbourhood: '', address: '',
    description: '', wifi: false, power_outlets: false,
    food_available: false, quiet_level: 'moderate',
    price_range: 'free', opening_hours: '', image_url: '',
  })

  function update(e) {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm({ ...form, [e.target.name]: val })
  }

  async function save() {
    setError('')
    if (!form.name || !form.type || !form.neighbourhood) {
      setError('Name, type and neighbourhood are required')
      return
    }
    try {
      const res = await fetch(`${API}/spots`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      navigate(`/spots/${data.id}`)
    } catch { setError('Failed to save. Is the server running?') }
  }

  const neighbourhoods = ['Beyazıt', 'Taksim', 'Kadıköy', 'Galata', 'Nişantaşı', 'Bebek', 'Fatih', 'Beşiktaş', 'Üsküdar', 'Şişli']

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Add a Study Spot</h1>
          <p className="page-sub">share a great place to study in Istanbul</p>
        </div>
      </div>

      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '2rem', maxWidth: '700px' }}>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={label}>Name *</label>
            <input name="name" placeholder="e.g. Beyazıt State Library" value={form.name} onChange={update} style={field} />
          </div>
          <div>
            <label style={label}>Type *</label>
            <select name="type" value={form.type} onChange={update} style={field}>
              <option value="library">Library</option>
              <option value="cafe">Cafe</option>
              <option value="coworking">Co-working Space</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={label}>Neighbourhood *</label>
            <select name="neighbourhood" value={form.neighbourhood} onChange={update} style={field}>
              <option value="">select neighbourhood</option>
              {neighbourhoods.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div>
            <label style={label}>Address</label>
            <input name="address" placeholder="street address" value={form.address} onChange={update} style={field} />
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={label}>Description</label>
          <textarea name="description" placeholder="describe this study spot..." value={form.description} onChange={update}
            style={{ ...field, minHeight: '80px', resize: 'vertical' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={label}>Quiet Level</label>
            <select name="quiet_level" value={form.quiet_level} onChange={update} style={field}>
              <option value="very quiet">Very Quiet</option>
              <option value="quiet">Quiet</option>
              <option value="moderate">Moderate</option>
              <option value="noisy">Noisy</option>
            </select>
          </div>
          <div>
            <label style={label}>Price Range</label>
            <select name="price_range" value={form.price_range} onChange={update} style={field}>
              <option value="free">Free</option>
              <option value="paid">Paid</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={label}>Opening Hours</label>
            <input name="opening_hours" placeholder="e.g. 09:00 - 21:00" value={form.opening_hours} onChange={update} style={field} />
          </div>
          <div>
            <label style={label}>Image URL</label>
            <input name="image_url" placeholder="https://..." value={form.image_url} onChange={update} style={field} />
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={label}>Amenities</label>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginTop: '8px' }}>
            {[
              { name: 'wifi', label: '📶 WiFi' },
              { name: 'power_outlets', label: '🔌 Power Outlets' },
              { name: 'food_available', label: '🍽 Food Available' },
            ].map(a => (
              <label key={a.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', cursor: 'pointer' }}>
                <input type="checkbox" name={a.name} checked={form[a.name]} onChange={update} />
                {a.label}
              </label>
            ))}
          </div>
        </div>

        {error && <div className="form-error" style={{ marginBottom: '12px' }}>{error}</div>}

        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-primary" onClick={save}>Submit Spot</button>
          <button className="btn btn-secondary" onClick={() => navigate('/spots')}>Cancel</button>
        </div>
      </div>
    </div>
  )
}