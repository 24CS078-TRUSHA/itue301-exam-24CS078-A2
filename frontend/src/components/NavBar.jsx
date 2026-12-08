import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { token, user, role, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const cls = (path) => (pathname === path ? 'nav-link active' : 'nav-link');
  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/');
  };
  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <Link className="brand" to="/" onClick={closeMenu}>
        <span className="brand-mark" aria-hidden="true">+</span>
        MediSlot
      </Link>
      <button
        className="menu-toggle"
        type="button"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? '×' : '☰'}
      </button>
      <div className={`nav-links${menuOpen ? ' is-open' : ''}`}>
        {!token && <Link className={cls('/')} to="/" onClick={closeMenu}>Login</Link>}
        {token && role !== 'doctor' && (
          <>
            <Link className={cls('/book')} to="/book" onClick={closeMenu}>Book Appointment</Link>
            <Link className={cls('/my-appointments')} to="/my-appointments" onClick={closeMenu}>My Appointments</Link>
          </>
        )}
        {token && role === 'doctor' && <Link className={cls('/doctor')} to="/doctor" onClick={closeMenu}>Doctor Panel</Link>}
      </div>
      {token && (
        <div className="nav-user">
          <span className="user-badge">
            <span>{user?.name}</span>
            <span className="user-role">{role}</span>
          </span>
          <button className="btn btn-small" onClick={handleLogout}>Logout</button>
        </div>
      )}
    </nav>
  );
}
