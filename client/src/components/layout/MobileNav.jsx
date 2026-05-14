import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, Search, Heart, MessageSquare, User, Sparkles } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useUIStore from '../../store/uiStore';
import './MobileNav.css';

export default function MobileNav() {
  const { isAuthenticated } = useAuthStore();
  const { openAuthModal } = useUIStore();
  const navigate = useNavigate();

  const handleProtected = (to) => {
    if (!isAuthenticated) { openAuthModal('login'); return; }
    navigate(to);
  };

  return (
    <nav className="mobile-nav hide-desktop">
      <NavLink to="/" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`} end>
        <Home size={22} />
        <span>Home</span>
      </NavLink>
      <NavLink to="/explore" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
        <Search size={22} />
        <span>Explore</span>
      </NavLink>
      <NavLink to="/ai-match" className={({ isActive }) => `mobile-nav-item mobile-nav-ai ${isActive ? 'active' : ''}`}>
        <Sparkles size={22} />
        <span>AI Match</span>
      </NavLink>
      <button onClick={() => handleProtected('/wishlist')} className="mobile-nav-item">
        <Heart size={22} />
        <span>Wishlist</span>
      </button>
      <button onClick={() => handleProtected('/profile')} className="mobile-nav-item">
        <User size={22} />
        <span>Profile</span>
      </button>
    </nav>
  );
}
