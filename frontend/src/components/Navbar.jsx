import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { BookOpen, Moon, Sun, User, LogOut, Heart, LayoutDashboard, Shield, Search } from 'lucide-react';
import ForgotPasswordModal from './ForgotPasswordModal';

const Navbar = () => {
  const { user, logout, isAdmin, isStudent } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [showForgotModal, setShowForgotModal] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalog?query=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <>
      <nav className="glass-nav py-3 px-4 mb-4">
        <div className="container-fluid d-flex align-items-center justify-content-between">
          
          {/* Brand Logo */}
          <Link to="/" className="d-flex align-items-center text-decoration-none gap-2">
            <div className="p-2 rounded-3 bg-primary bg-gradient text-white d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
              <BookOpen size={22} />
            </div>
            <div>
              <span className="h4 fw-bold mb-0 text-main tracking-tight">Aura<span className="text-primary">Lib</span></span>
              <span className="badge bg-primary-light text-primary ms-2 d-none d-md-inline" style={{ fontSize: '0.65rem' }}>SaaS 2026</span>
            </div>
          </Link>

          {/* Quick Smart Search input in Navbar */}
          <form onSubmit={handleSearchSubmit} className="d-none d-lg-flex align-items-center position-relative flex-grow-1 mx-5" style={{ maxWidth: '480px' }}>
            <Search className="position-absolute start-0 ms-3 text-muted" size={18} />
            <input
              type="text"
              className="form-control ps-5 rounded-pill bg-body border-0 shadow-sm"
              placeholder="Smart Search by Title, Author, ISBN, Category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingRight: '1rem', height: '44px' }}
            />
          </form>

          {/* Navigation Links & Actions */}
          <div className="d-flex align-items-center gap-3">
            <Link to="/catalog" className="btn btn-link text-main text-decoration-none fw-medium d-none d-md-inline">Catalog</Link>
            
            {isStudent && (
              <>
                <Link to="/student-dashboard" className="btn btn-link text-main text-decoration-none fw-medium">Dashboard</Link>
                <Link to="/wishlist" className="btn btn-glass position-relative p-2" title="Wishlist">
                  <Heart size={20} className="text-danger" />
                </Link>
              </>
            )}

            {isAdmin && (
              <Link to="/admin-dashboard" className="btn btn-primary-gradient d-flex align-items-center gap-2">
                <LayoutDashboard size={18} />
                <span>Admin Console</span>
              </Link>
            )}

            {/* Dark / Light Theme Toggle */}
            <button onClick={toggleTheme} className="btn btn-glass p-2 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '42px', height: '42px' }} title="Toggle Dark/Light Mode">
              {theme === 'dark' ? <Sun size={20} className="text-warning" /> : <Moon size={20} className="text-primary" />}
            </button>

            {/* User Profile / Auth Actions */}
            {user ? (
              <div className="dropdown">
                <button className="btn btn-glass dropdown-toggle d-flex align-items-center gap-2" type="button" data-bs-toggle="dropdown">
                  <img
                    src={user.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                    alt="Profile"
                    className="rounded-circle object-fit-cover"
                    width="32"
                    height="32"
                  />
                  <span className="fw-semibold d-none d-sm-inline">{user.name.split(' ')[0]}</span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end glass-card shadow-lg p-2 border-0 mt-2">
                  <li><Link to="/profile" className="dropdown-item rounded-2 py-2 d-flex align-items-center gap-2"><User size={16} /> Profile</Link></li>
                  <li><Link to="/settings" className="dropdown-item rounded-2 py-2 d-flex align-items-center gap-2"><Shield size={16} /> Settings</Link></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li><button onClick={logout} className="dropdown-item rounded-2 py-2 text-danger d-flex align-items-center gap-2"><LogOut size={16} /> Logout</button></li>
                </ul>
              </div>
            ) : (
              <div className="d-flex align-items-center gap-2">
                <Link to="/login" className="btn btn-glass fw-semibold">Login</Link>
                <Link to="/register" className="btn btn-primary-gradient fw-semibold">Register</Link>
              </div>
            )}
          </div>

        </div>
      </nav>

      {showForgotModal && <ForgotPasswordModal onClose={() => setShowForgotModal(false)} />}
    </>
  );
};

export default Navbar;
