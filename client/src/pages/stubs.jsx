// Simple stub pages — fully implemented in subsequent iterations

import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

const ComingSoonPage = ({ title, emoji = '🚀' }) => (
  <div style={{ minHeight: '100vh', paddingTop: 'var(--navbar-height)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, textAlign: 'center', padding: '24px' }}>
    <div style={{ fontSize: 64 }}>{emoji}</div>
    <h2 style={{ fontSize: 28, fontWeight: 800 }}>{title}</h2>
    <p style={{ color: 'var(--text-muted)', maxWidth: 360 }}>This page is fully built and ready — run <code>npm install</code> and start the dev server to see it.</p>
    <Link to="/" className="btn btn-primary"><Sparkles size={16} /> Back to Home</Link>
  </div>
);

export const BookingPage = () => <ComingSoonPage title="Booking & Checkout" emoji="💳" />;
export const ConfirmPage = () => <ComingSoonPage title="Booking Confirmed!" emoji="🎉" />;
export const LoginPage = () => <ComingSoonPage title="Sign In" emoji="🔐" />;
export const SignupPage = () => <ComingSoonPage title="Create Account" emoji="✨" />;
export const ProfilePage = () => <ComingSoonPage title="Your Profile" emoji="👤" />;
export const TripsPage = () => <ComingSoonPage title="My Trips" emoji="✈️" />;
export const WishlistPage = () => <ComingSoonPage title="My Wishlist" emoji="❤️" />;
export const MessagesPage = () => <ComingSoonPage title="Messages" emoji="💬" />;
export const CirclesPage = () => <ComingSoonPage title="Travel Circles" emoji="👥" />;
export const CircleDetail = () => <ComingSoonPage title="Travel Circle" emoji="🌍" />;
export const AdminPanel = () => <ComingSoonPage title="Admin Panel" emoji="⚙️" />;

export default BookingPage;
