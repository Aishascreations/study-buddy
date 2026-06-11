import { useNavigate, useLocation } from 'react-router-dom'
import { useState } from 'react'

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const [menuOpen, setMenuOpen] = useState(false)

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/')
  }

  function isActive(path) {
    return location.pathname === path ? 'nav-link active' : 'nav-link'
  }

  return (
    <nav className="navbar">
      <div
        className="nav-logo"
        onClick={() => navigate('/')}
        style={{ cursor: 'pointer' }}
      >
        📚 StudyBuddy
      </div>

      <div className="nav-links">
        <button className={isActive('/')} onClick={() => navigate('/')}>
          Home
        </button>
        <button className={isActive('/spots')} onClick={() => navigate('/spots')}>
          Spots
        </button>
        {token && (
          <>
            <button className={isActive('/saved')} onClick={() => navigate('/saved')}>
              Saved
            </button>
            <button className={isActive('/ai')} onClick={() => navigate('/ai')}>
              ✨ AI Pick
            </button>
            <button className={isActive('/add-spot')} onClick={() => navigate('/add-spot')}>
              + Add Spot
            </button>
          </>
        )}
        {token ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '13px', color: 'var(--text3)' }}>
              {user.name}
            </span>
            <button className="btn btn-secondary btn-sm" onClick={logout}>
              Logout
            </button>
          </div>
        ) : (
          <button
            className="btn btn-primary btn-sm"
            onClick={() => navigate('/auth')}
          >
            Login
          </button>
        )}
      </div>
    </nav>
  )
}