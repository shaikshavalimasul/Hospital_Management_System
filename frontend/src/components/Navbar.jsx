import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Activity, Calendar, Home, LogOut, User, Users, LayoutDashboard, BedDouble } from 'lucide-react';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/'); };
  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          <Activity size={24} />
          <span>MediCare HMS</span>
        </Link>

        <div className="navbar-links">
          <Link to="/" className={`nav-link ${isActive('/')}`}><Home size={16} />Home</Link>
          <Link to="/doctors" className={`nav-link ${isActive('/doctors')}`}><Users size={16} />Doctors</Link>
          {user && (
            <>
              <Link to="/book" className={`nav-link ${isActive('/book')}`}><Calendar size={16} />Book</Link>
              <Link to="/rooms" className={`nav-link ${isActive('/rooms')}`}><BedDouble size={16} />Rooms</Link>
              <Link to="/my-appointments" className={`nav-link ${isActive('/my-appointments')}`}><Calendar size={16} />My Appointments</Link>
              {user.role === 'admin' && (
                <Link to="/admin" className={`nav-link ${isActive('/admin')}`}><LayoutDashboard size={16} />Admin</Link>
              )}
            </>
          )}
        </div>

        <div className="navbar-actions">
          {user ? (
            <div className="user-menu">
              <span className="user-name"><User size={16} />{user.name}</span>
              <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                <LogOut size={14} />Logout
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
