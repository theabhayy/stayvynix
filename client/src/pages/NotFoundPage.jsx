import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Home, Search } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <>
      <Helmet><title>404 — Page Not Found | Stayvynix</title></Helmet>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '24px', paddingTop: 'var(--navbar-height)' }}>
        <motion.div animate={{ y: [0, -15, 0] }} transition={{ duration: 3, repeat: Infinity }}>
          <div style={{ fontSize: 100, marginBottom: 24 }}>🏝️</div>
        </motion.div>
        <h1 style={{ fontSize: 'clamp(60px, 12vw, 120px)', fontWeight: 900, fontFamily: 'Outfit', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1 }}>404</h1>
        <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>This island doesn't exist</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 16, maxWidth: 360, marginBottom: 36 }}>The page you're looking for has drifted away. Let's get you back on course.</p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link to="/" className="btn btn-primary btn-lg"><Home size={18} /> Go Home</Link>
          <Link to="/explore" className="btn btn-secondary btn-lg"><Search size={18} /> Explore Stays</Link>
        </div>
      </div>
    </>
  );
}
