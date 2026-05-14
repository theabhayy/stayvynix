import React, { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Sparkles, ArrowRight, MapPin, Star, Shield, Zap, Users, Globe, ChevronRight } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import api from '../lib/api';
import PropertyCard from '../components/property/PropertyCard';
import { PropertyCardSkeleton } from '../components/shared/SkeletonLoader';
import useUIStore from '../store/uiStore';
import './HomePage.css';

const CATEGORIES = [
  { label: 'Beachfront', emoji: '🏖️', value: 'beachfront', color: '#06b6d4' },
  { label: 'Mountain', emoji: '⛰️', value: 'mountain', color: '#8b5cf6' },
  { label: 'City', emoji: '🏙️', value: 'city', color: '#6366f1' },
  { label: 'Treehouse', emoji: '🌲', value: 'treehouse', color: '#10b981' },
  { label: 'Cabin', emoji: '🏡', value: 'cabin', color: '#f59e0b' },
  { label: 'Villa', emoji: '🏛️', value: 'villa', color: '#ec4899' },
  { label: 'Tropical', emoji: '🌴', value: 'tropical', color: '#14b8a6' },
  { label: 'Castle', emoji: '🏰', value: 'castle', color: '#a855f7' },
];

const STATS = [
  { value: '50K+', label: 'Properties', icon: '🏡' },
  { value: '120+', label: 'Countries', icon: '🌍' },
  { value: '2M+', label: 'Happy Guests', icon: '😊' },
  { value: '4.9★', label: 'Average Rating', icon: '⭐' },
];

const FEATURES = [
  { icon: <Sparkles size={24} />, title: 'AI Stay Matchmaking', description: 'Our AI learns your mood, travel style, and preferences to curate the perfect stay — every time.', color: '#6366f1', link: '/ai-match' },
  { icon: <Users size={24} />, title: 'Travel Circles', description: 'Plan group trips collaboratively. Vote on stays, split expenses, build itineraries, and chat in real-time.', color: '#8b5cf6', link: '/circles' },
  { icon: <Zap size={24} />, title: 'Instant Booking', description: 'Skip the waiting game. Confirm stays instantly with one click and get immediate confirmation emails.', color: '#06b6d4', link: '/explore?instantBook=true' },
  { icon: <Shield size={24} />, title: 'Guaranteed Protection', description: 'Every booking is protected with our Guest Guarantee, 24/7 support, and secure Stripe payments.', color: '#10b981', link: '#' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { openAuthModal } = useUIStore();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '40%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const [search, setSearch] = React.useState('');

  const { data: featuredData, isLoading: featuredLoading } = useQuery({
    queryKey: ['featured-properties'],
    queryFn: () => api.get('/properties/featured').then(r => r.data.data),
  });

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/explore?search=${encodeURIComponent(search)}`);
    else navigate('/explore');
  };

  return (
    <>
      <Helmet>
        <title>Stayvynix — AI-Powered Premium Travel & Stay Booking</title>
      </Helmet>

      {/* ─── HERO ──────────────────────────────────────────────────────────── */}
      <section className="hero" ref={heroRef}>
        {/* Animated background orbs */}
        <div className="hero-bg">
          <motion.div className="orb orb-1" animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }} transition={{ duration: 20, repeat: Infinity, ease: 'linear' }} />
          <motion.div className="orb orb-2" animate={{ scale: [1.2, 1, 1.2], rotate: [0, -90, 0] }} transition={{ duration: 25, repeat: Infinity, ease: 'linear' }} />
          <motion.div className="orb orb-3" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 15, repeat: Infinity, ease: 'linear' }} />
          <div className="hero-grid-overlay" />
        </div>

        <motion.div className="hero-content container" style={{ y: heroY, opacity: heroOpacity }}>
          {/* Badge */}
          <motion.div
            className="hero-badge"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Sparkles size={14} />
            <span>AI-Powered Travel Platform</span>
            <span className="hero-badge-new">NEW</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            className="hero-title"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Find your perfect stay,
            <br />
            <span className="gradient-text">anywhere in the world</span>
          </motion.h1>

          <motion.p
            className="hero-subtitle"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            AI-powered recommendations tailored to your mood, style, and budget.
            From beachfront villas to mountain cabins — your dream stay awaits.
          </motion.p>

          {/* Search bar */}
          <motion.form
            className="hero-search"
            onSubmit={handleSearch}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="hero-search-inner">
              <div className="hero-search-field">
                <label className="hero-search-label">Where</label>
                <input
                  className="hero-search-input"
                  placeholder="Search destinations..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="hero-search-divider" />
              <div className="hero-search-field">
                <label className="hero-search-label">Check in</label>
                <input type="date" className="hero-search-input" min={new Date().toISOString().split('T')[0]} />
              </div>
              <div className="hero-search-divider" />
              <div className="hero-search-field">
                <label className="hero-search-label">Guests</label>
                <input type="number" className="hero-search-input" placeholder="Add guests" min={1} max={20} />
              </div>
              <motion.button
                type="submit"
                className="hero-search-btn"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <MapPin size={18} />
                <span>Search</span>
              </motion.button>
            </div>
          </motion.form>

          {/* CTA Row */}
          <motion.div
            className="hero-cta-row"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <Link to="/ai-match" className="btn btn-primary btn-lg hero-ai-btn">
              <Sparkles size={18} />
              Try AI Matchmaking
            </Link>
            <Link to="/explore" className="btn btn-secondary btn-lg">
              Explore Stays
              <ArrowRight size={18} />
            </Link>
          </motion.div>

          {/* Trust badges */}
          <motion.div
            className="hero-trust"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <span>🔒 Secure payments</span>
            <span>·</span>
            <span>⚡ Instant confirmation</span>
            <span>·</span>
            <span>🛡️ Guest protection</span>
          </motion.div>
        </motion.div>

        {/* Floating property preview cards */}
        <motion.div
          className="hero-float-cards"
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7, duration: 0.8 }}
        >
          <motion.div className="float-card" animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity }}>
            <span className="float-card-emoji">🏖️</span>
            <div>
              <p className="float-card-name">Maldives Beach Villa</p>
              <p className="float-card-price">$420 / night</p>
              <div className="float-card-rating">⭐ 4.97 · 132 reviews</div>
            </div>
          </motion.div>
          <motion.div className="float-card float-card-2" animate={{ y: [0, 12, 0] }} transition={{ duration: 4, repeat: Infinity, delay: 1 }}>
            <span className="float-card-emoji">⛰️</span>
            <div>
              <p className="float-card-name">Swiss Alpine Chalet</p>
              <p className="float-card-price">$280 / night</p>
              <div className="float-card-rating">⭐ 4.94 · 89 reviews</div>
            </div>
          </motion.div>
          <motion.div className="float-badge animate-glow">
            <Sparkles size={14} /> AI Matched 97%
          </motion.div>
        </motion.div>
      </section>

      {/* ─── STATS ─────────────────────────────────────────────────────────── */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                className="stat-item"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <span className="stat-emoji">{stat.icon}</span>
                <p className="stat-value gradient-text">{stat.value}</p>
                <p className="stat-label">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CATEGORIES ────────────────────────────────────────────────────── */}
      <section className="section">
        <div className="container">
          <motion.div
            className="section-header"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="section-title">Explore by type</h2>
            <Link to="/explore" className="btn btn-ghost">
              View all <ChevronRight size={16} />
            </Link>
          </motion.div>
          <div className="categories-grid">
            {CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat.value}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={`/explore?category=${cat.value}`} className="category-card">
                  <div className="category-emoji" style={{ '--cat-color': cat.color }}>{cat.emoji}</div>
                  <span className="category-label">{cat.label}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURED PROPERTIES ───────────────────────────────────────────── */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <motion.div
            className="section-header"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div>
              <h2 className="section-title">Featured stays</h2>
              <p className="section-subtitle">Hand-picked properties our guests love most</p>
            </div>
            <Link to="/explore?featured=true" className="btn btn-secondary">
              View all <ArrowRight size={16} />
            </Link>
          </motion.div>

          <div className="grid-4">
            {featuredLoading
              ? Array.from({ length: 8 }).map((_, i) => <PropertyCardSkeleton key={i} />)
              : (featuredData || []).map((p, i) => <PropertyCard key={p._id} property={p} index={i} />)
            }
          </div>
        </div>
      </section>

      {/* ─── AI MATCHMAKING CTA ────────────────────────────────────────────── */}
      <section className="ai-cta-section section">
        <div className="container">
          <motion.div
            className="ai-cta-card"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="ai-cta-content">
              <div className="ai-cta-badge">
                <Sparkles size={16} /> AI Feature
              </div>
              <h2 className="ai-cta-title">
                Let AI find your <span className="gradient-text">perfect stay</span>
              </h2>
              <p className="ai-cta-desc">
                Answer a few questions about your mood, travel style, and preferences. 
                Our AI will curate a personalized list of stays with match scores and tailored explanations.
              </p>
              <div className="ai-cta-features">
                {['Mood-based matching', 'Budget optimization', 'Weather aware', 'Workation vs vacation'].map(f => (
                  <span key={f} className="ai-cta-feature">✓ {f}</span>
                ))}
              </div>
              <Link to="/ai-match" className="btn btn-primary btn-lg">
                <Sparkles size={18} /> Start AI Matching
              </Link>
            </div>
            <div className="ai-cta-visual">
              <div className="ai-visual-ring" />
              <div className="ai-visual-center">
                <Sparkles size={48} />
                <p>AI Curator</p>
              </div>
              {['🏖️', '⛰️', '🏡', '🌴', '🏰', '🏙️'].map((e, i) => (
                <motion.div
                  key={i}
                  className="ai-visual-orbit"
                  style={{ '--deg': `${i * 60}deg` }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20 + i * 2, repeat: Infinity, ease: 'linear' }}
                >
                  <span className="ai-orbit-emoji">{e}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── TRAVEL CIRCLES CTA ────────────────────────────────────────────── */}
      <section className="circles-cta-section section">
        <div className="container">
          <motion.div
            className="circles-cta"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="circles-emoji-grid">
              {['🇯🇵', '🇮🇹', '🇫🇷', '🇬🇷', '🇦🇺', '🇲🇻'].map((flag, i) => (
                <motion.span
                  key={i}
                  className="circles-flag"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 2 + i * 0.3, repeat: Infinity, delay: i * 0.2 }}
                >
                  {flag}
                </motion.span>
              ))}
            </div>
            <h2 className="circles-cta-title">Plan trips with your <span className="gradient-text">Travel Circle</span></h2>
            <p className="circles-cta-desc">
              Create a private group, invite friends, vote on stays together, split expenses automatically, and build shared itineraries. Travel planning, reinvented.
            </p>
            <div className="circles-cta-features-row">
              {[
                { icon: '🗳️', text: 'Vote on properties' },
                { icon: '💸', text: 'Auto expense splitting' },
                { icon: '💬', text: 'Real-time group chat' },
                { icon: '📅', text: 'Shared itinerary' },
              ].map((f) => (
                <div key={f.text} className="circle-feature-chip">
                  <span>{f.icon}</span>
                  <span>{f.text}</span>
                </div>
              ))}
            </div>
            <div className="circles-cta-buttons">
              <Link to="/circles" className="btn btn-primary btn-lg">
                <Users size={18} /> Create a Travel Circle
              </Link>
              <Link to="/circles" className="btn btn-secondary">
                See how it works <ArrowRight size={16} />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── FEATURES GRID ─────────────────────────────────────────────────── */}
      <section className="section features-section">
        <div className="container">
          <motion.div
            className="section-header center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="section-title">Why Stayvynix?</h2>
            <p className="section-subtitle">Built for the modern traveler who demands more than just a booking platform.</p>
          </motion.div>
          <div className="features-grid">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                className="feature-card"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -6 }}
              >
                <div className="feature-icon" style={{ background: `${f.color}18`, color: f.color }}>
                  {f.icon}
                </div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.description}</p>
                <Link to={f.link} className="feature-link">
                  Learn more <ArrowRight size={14} />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
