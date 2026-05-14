import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Globe, Menu, X, Bell, Heart, MessageSquare,
  User, Home, LogOut, Settings, Star, Sparkles,
  ChevronDown, Sun, Moon, Users, LayoutDashboard,
} from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useUIStore from '../../store/uiStore';
import './Navbar.css';

const CATEGORIES = [
  { label: 'Beachfront', icon: '🏖️', value: 'beachfront' },
  { label: 'Mountain', icon: '⛰️', value: 'mountain' },
  { label: 'City', icon: '🏙️', value: 'city' },
  { label: 'Cabin', icon: '🏡', value: 'cabin' },
  { label: 'Treehouse', icon: '🌲', value: 'treehouse' },
  { label: 'Villa', icon: '🏛️', value: 'villa' },
  { label: 'Tropical', icon: '🌴', value: 'tropical' },
  { label: 'Castle', icon: '🏰', value: 'castle' },
  { label: 'Farm', icon: '🌾', value: 'farm' },
  { label: 'Ski', icon: '⛷️', value: 'ski' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [searchVal, setSearchVal] = useState('');
  const userMenuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { theme, toggleTheme, openAuthModal, toggleNotifPanel } = useUIStore();

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on outside click
  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchVal)}`);
      setSearchExpanded(false);
      setSearchVal('');
    }
  };

  const handleLogout = async () => {
    await logout();
    setUserMenuOpen(false);
    navigate('/');
  };

  const getInitials = (name) => name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <>
      <motion.nav
        className={`navbar ${scrolled || !isHome ? 'navbar-solid' : 'navbar-transparent'}`}
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <div className="navbar-inner">
          {/* Logo */}
          <Link to="/" className="navbar-logo">
            <span className="logo-icon">✦</span>
            <span className="logo-text">Stay<span className="logo-accent">vynix</span></span>
          </Link>

          {/* Center: Search or Categories */}
          <div className="navbar-center">
            {isHome && !scrolled ? (
              <div className="category-scroll">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.value}
                    to={`/explore?category=${cat.value}`}
                    className="category-chip"
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.label}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <motion.button
                className="navbar-search-pill"
                onClick={() => setSearchExpanded(true)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Search size={16} />
                <span>Search destinations...</span>
                <span className="search-pill-divider" />
                <span className="search-pill-dates">Dates</span>
                <span className="search-pill-divider" />
                <span className="search-pill-guests">Guests</span>
              </motion.button>
            )}
          </div>

          {/* Right: Actions */}
          <div className="navbar-actions">
            {/* AI Match */}
            <Link to="/ai-match" className="btn btn-ghost btn-sm navbar-action-btn hide-mobile">
              <Sparkles size={16} className="text-primary" />
              <span>AI Match</span>
            </Link>

            {/* Theme Toggle */}
            <motion.button
              className="btn btn-icon btn-secondary"
              onClick={toggleTheme}
              whileTap={{ rotate: 180 }}
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </motion.button>

            {isAuthenticated ? (
              <>
                {/* Notifications */}
                <motion.button
                  className="btn btn-icon btn-ghost notif-btn"
                  onClick={toggleNotifPanel}
                  whileTap={{ scale: 0.9 }}
                >
                  <Bell size={20} />
                  <span className="notif-dot" />
                </motion.button>

                {/* Messages */}
                <Link to="/messages" className="btn btn-icon btn-ghost hide-mobile">
                  <MessageSquare size={20} />
                </Link>

                {/* User Menu */}
                <div className="user-menu-wrap" ref={userMenuRef}>
                  <motion.button
                    className="user-menu-trigger"
                    onClick={() => setUserMenuOpen((p) => !p)}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Menu size={18} className="hamburger-icon" />
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.name} className="avatar avatar-sm" />
                    ) : (
                      <div className="avatar avatar-sm">{getInitials(user?.name)}</div>
                    )}
                  </motion.button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        className="user-dropdown"
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                      >
                        <div className="dropdown-header">
                          <p className="dropdown-name">{user?.name}</p>
                          <p className="dropdown-email">{user?.email}</p>
                          <span className={`badge badge-primary`}>{user?.loyaltyTier}</span>
                        </div>
                        <div className="dropdown-divider" />
                        <DropdownItem icon={<User size={15} />} label="Profile" to="/profile" onClose={() => setUserMenuOpen(false)} />
                        <DropdownItem icon={<Home size={15} />} label="My Trips" to="/trips" onClose={() => setUserMenuOpen(false)} />
                        <DropdownItem icon={<Heart size={15} />} label="Wishlist" to="/wishlist" onClose={() => setUserMenuOpen(false)} />
                        <DropdownItem icon={<Users size={15} />} label="Travel Circles" to="/circles" onClose={() => setUserMenuOpen(false)} />
                        {(user?.role === 'host' || user?.role === 'admin') && (
                          <DropdownItem icon={<LayoutDashboard size={15} />} label="Host Dashboard" to="/host" onClose={() => setUserMenuOpen(false)} />
                        )}
                        {user?.role === 'admin' && (
                          <DropdownItem icon={<Settings size={15} />} label="Admin Panel" to="/admin" onClose={() => setUserMenuOpen(false)} />
                        )}
                        <div className="dropdown-divider" />
                        <button className="dropdown-item dropdown-logout" onClick={handleLogout}>
                          <LogOut size={15} />
                          <span>Sign out</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="auth-buttons">
                <button className="btn btn-ghost btn-sm" onClick={() => openAuthModal('login')}>Sign in</button>
                <motion.button
                  className="btn btn-primary btn-sm"
                  onClick={() => openAuthModal('register')}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  Get started
                </motion.button>
              </div>
            )}
          </div>
        </div>
      </motion.nav>

      {/* Expanded Search Overlay */}
      <AnimatePresence>
        {searchExpanded && (
          <motion.div
            className="search-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchExpanded(false)}
          >
            <motion.form
              className="search-overlay-box"
              initial={{ y: -20, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -20, opacity: 0, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSearch}
            >
              <Search size={20} className="search-overlay-icon" />
              <input
                autoFocus
                className="search-overlay-input"
                placeholder="Search destinations, properties..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm">Search</button>
              <button type="button" className="btn btn-icon btn-ghost" onClick={() => setSearchExpanded(false)}>
                <X size={18} />
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function DropdownItem({ icon, label, to, onClose }) {
  const navigate = useNavigate();
  return (
    <button className="dropdown-item" onClick={() => { navigate(to); onClose(); }}>
      {icon}
      <span>{label}</span>
    </button>
  );
}
