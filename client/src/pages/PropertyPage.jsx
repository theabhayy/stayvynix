import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { MapPin, Star, Wifi, Users, Bed, Bath, Heart, Share2, ChevronLeft, ChevronRight, Shield, Award, Calendar, X } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import api from '../lib/api';
import useAuthStore from '../store/authStore';
import useUIStore from '../store/uiStore';
import { TextSkeleton } from '../components/shared/SkeletonLoader';
import toast from 'react-hot-toast';
import './PropertyPage.css';

const AMENITY_ICONS = { wifi: '📶', pool: '🏊', gym: '🏋️', kitchen: '🍳', parking: '🚗', 'air-conditioning': '❄️', 'hot-tub': '♨️', fireplace: '🔥', workspace: '💻', 'pets-allowed': '🐾', 'beach-access': '🏖️', 'breakfast-included': '☕' };

export default function PropertyPage() {
  const { id } = useParams();
  const { isAuthenticated, isInWishlist, toggleWishlist } = useAuthStore();
  const { openAuthModal } = useUIStore();
  const [imgIdx, setImgIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);

  const { data: property, isLoading } = useQuery({
    queryKey: ['property', id],
    queryFn: () => api.get(`/properties/${id}`).then(r => r.data.data),
  });

  if (isLoading) return <PropertyPageSkeleton />;
  if (!property) return <div style={{ paddingTop: 120, textAlign: 'center' }}>Property not found</div>;

  const images = property.images || [];
  const nights = checkIn && checkOut ? Math.ceil((new Date(checkOut) - new Date(checkIn)) / 86400000) : 0;
  const subtotal = nights * (property.pricing?.perNight || 0);
  const serviceFee = Math.round(subtotal * 0.12);
  const cleaningFee = property.pricing?.cleaningFee || 0;
  const total = subtotal + serviceFee + cleaningFee;

  const handleBook = () => {
    if (!isAuthenticated) { openAuthModal('login'); return; }
    if (!checkIn || !checkOut) { toast.error('Please select dates'); return; }
    window.location.href = `/booking/${id}?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`;
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) { openAuthModal('login'); return; }
    toggleWishlist(id);
    await api.post(`/users/wishlist/${id}`).catch(() => toggleWishlist(id));
  };

  return (
    <>
      <Helmet><title>{property.title} — Stayvynix</title></Helmet>
      <div className="property-page">
        {/* Header */}
        <div className="property-header container">
          <Link to="/explore" className="back-link"><ChevronLeft size={18} /> Back</Link>
          <div className="property-header-actions">
            <button className="btn btn-ghost btn-sm" onClick={() => navigator.share?.({ title: property.title, url: window.location.href })}><Share2 size={16} /> Share</button>
            <button className={`btn btn-ghost btn-sm ${isInWishlist(id) ? 'wishlist-active' : ''}`} onClick={handleWishlist}>
              <Heart size={16} fill={isInWishlist(id) ? 'currentColor' : 'none'} /> Save
            </button>
          </div>
        </div>

        {/* Gallery */}
        <div className="gallery-wrap container">
          <div className="gallery-main" onClick={() => setLightbox(true)}>
            {images[imgIdx] ? (
              <img src={images[imgIdx].url} alt={property.title} className="gallery-main-img" />
            ) : <div className="gallery-placeholder">🏡</div>}
            <div className="gallery-nav">
              <button className="gallery-nav-btn" onClick={(e) => { e.stopPropagation(); setImgIdx(p => Math.max(0, p-1)); }}><ChevronLeft size={20} /></button>
              <span className="gallery-counter">{imgIdx+1} / {images.length}</span>
              <button className="gallery-nav-btn" onClick={(e) => { e.stopPropagation(); setImgIdx(p => Math.min(images.length-1, p+1)); }}><ChevronRight size={20} /></button>
            </div>
          </div>
          <div className="gallery-thumbs">
            {images.slice(0, 4).map((img, i) => (
              <button key={i} className={`gallery-thumb ${i === imgIdx ? 'active' : ''}`} onClick={() => setImgIdx(i)}>
                <img src={img.url} alt="" />
                {i === 3 && images.length > 4 && <div className="gallery-more">+{images.length - 4}</div>}
              </button>
            ))}
          </div>
        </div>

        {/* Content + Booking widget */}
        <div className="property-content container">
          <div className="property-main">
            {/* Title */}
            <div className="property-title-row">
              <div>
                <span className={`badge badge-neutral`} style={{ textTransform: 'capitalize', marginBottom: 8 }}>{property.category}</span>
                <h1 className="property-title">{property.title}</h1>
                <div className="property-location-row">
                  <MapPin size={15} />{property.location?.city}, {property.location?.country}
                  {property.ratings?.average > 0 && (
                    <span className="property-rating-badge">
                      <Star size={14} fill="currentColor" /> {property.ratings.average.toFixed(1)} · {property.ratings.count} reviews
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Stats row */}
            <div className="property-stats-row">
              <span><Bed size={16} /> {property.capacity?.bedrooms} bedrooms</span>
              <span><Users size={16} /> {property.capacity?.maxGuests} guests</span>
              <span><Bath size={16} /> {property.capacity?.bathrooms} baths</span>
              {property.instantBook && <span className="badge badge-success">⚡ Instant Book</span>}
            </div>

            {/* Host */}
            <div className="host-card">
              {property.host?.avatar ? (
                <img src={property.host.avatar} className="avatar avatar-lg" alt={property.host.name} />
              ) : <div className="avatar avatar-lg">{property.host?.name?.[0]}</div>}
              <div>
                <p className="host-name">Hosted by {property.host?.name}</p>
                <p className="host-since">Host since {new Date(property.host?.hostSince || property.host?.createdAt).getFullYear()}</p>
                {property.host?.languages?.length > 0 && <p className="host-langs">Speaks: {property.host.languages.join(', ')}</p>}
              </div>
              <div className="host-badges">
                <span className="badge badge-primary"><Shield size={12} /> Verified</span>
                {property.host?.hostRating > 4.8 && <span className="badge badge-warning"><Award size={12} /> Superhost</span>}
              </div>
            </div>

            <div className="property-divider" />

            {/* Description */}
            <div className="property-description">
              <h2>About this space</h2>
              <p>{property.description}</p>
            </div>

            {/* Amenities */}
            {property.amenities?.length > 0 && (
              <div className="property-amenities">
                <h2>What this place offers</h2>
                <div className="amenities-grid">
                  {property.amenities.map(a => (
                    <div key={a} className="amenity-item">
                      <span>{AMENITY_ICONS[a] || '✓'}</span>
                      <span style={{ textTransform: 'capitalize' }}>{a.replace(/-/g,' ')}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Rules */}
            <div className="property-rules">
              <h2>House rules</h2>
              <div className="rules-grid">
                <div className="rule-item"><Calendar size={16} /> Check-in: {property.rules?.checkInTime}</div>
                <div className="rule-item"><Calendar size={16} /> Check-out: {property.rules?.checkOutTime}</div>
                <div className="rule-item">{property.rules?.allowPets ? '✓ Pets allowed' : '✗ No pets'}</div>
                <div className="rule-item">{property.rules?.allowSmoking ? '✓ Smoking allowed' : '✗ No smoking'}</div>
              </div>
            </div>
          </div>

          {/* Booking Widget */}
          <div className="booking-widget-wrap">
            <motion.div className="booking-widget" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="booking-price-row">
                <span className="booking-price">${property.pricing?.perNight}</span>
                <span className="booking-per"> / night</span>
              </div>

              {property.ratings?.average > 0 && (
                <div className="booking-rating">
                  <Star size={14} fill="currentColor" style={{ color: 'var(--color-amber)' }} />
                  {property.ratings.average.toFixed(1)} · {property.ratings.count} reviews
                </div>
              )}

              <div className="booking-dates">
                <div className="date-field">
                  <label>CHECK IN</label>
                  <input type="date" min={new Date().toISOString().split('T')[0]} value={checkIn} onChange={e => setCheckIn(e.target.value)} />
                </div>
                <div className="date-divider" />
                <div className="date-field">
                  <label>CHECK OUT</label>
                  <input type="date" min={checkIn || new Date().toISOString().split('T')[0]} value={checkOut} onChange={e => setCheckOut(e.target.value)} />
                </div>
              </div>

              <div className="guests-field">
                <label>GUESTS</label>
                <div className="guests-counter">
                  <button onClick={() => setGuests(g => Math.max(1, g-1))}>-</button>
                  <span>{guests} guest{guests > 1 ? 's' : ''}</span>
                  <button onClick={() => setGuests(g => Math.min(property.capacity?.maxGuests || 16, g+1))}>+</button>
                </div>
              </div>

              <motion.button className="btn btn-primary btn-full booking-btn" onClick={handleBook} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                {property.instantBook ? '⚡ Book Instantly' : 'Reserve'}
              </motion.button>

              {nights > 0 && (
                <div className="booking-breakdown">
                  <div className="breakdown-row">
                    <span>${property.pricing?.perNight} × {nights} nights</span>
                    <span>${subtotal}</span>
                  </div>
                  {cleaningFee > 0 && <div className="breakdown-row"><span>Cleaning fee</span><span>${cleaningFee}</span></div>}
                  <div className="breakdown-row"><span>Service fee</span><span>${serviceFee}</span></div>
                  <div className="breakdown-row total-row"><span>Total</span><span>${total}</span></div>
                </div>
              )}

              <p className="booking-note">You won't be charged yet</p>
            </motion.div>
          </div>
        </div>

        {/* Reviews */}
        {property.reviews?.length > 0 && (
          <div className="container property-reviews">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <h2>Reviews</h2>
              <div style={{ display: 'flex', gap: 4, alignItems: 'center', color: 'var(--color-amber)' }}>
                <Star size={18} fill="currentColor" />
                <span style={{ fontWeight: 700, fontSize: 18 }}>{property.ratings?.average.toFixed(1)}</span>
              </div>
            </div>
            <div className="reviews-grid">
              {property.reviews.map(review => (
                <div key={review._id} className="review-card">
                  <div className="review-header">
                    {review.reviewer?.avatar
                      ? <img src={review.reviewer.avatar} className="avatar avatar-sm" alt={review.reviewer.name} />
                      : <div className="avatar avatar-sm">{review.reviewer?.name?.[0]}</div>}
                    <div>
                      <p className="review-author">{review.reviewer?.name}</p>
                      <p className="review-date">{new Date(review.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                    </div>
                    <div className="stars">{Array.from({ length: review.rating }).map((_, i) => <Star key={i} size={14} fill="currentColor" style={{ color: 'var(--color-amber)' }} />)}</div>
                  </div>
                  <p className="review-comment">{review.comment}</p>
                  {review.hostResponse && (
                    <div className="host-response">
                      <p style={{ fontWeight: 600, marginBottom: 4 }}>Response from host:</p>
                      <p>{review.hostResponse.comment}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(false)}>
          <button className="lightbox-close"><X size={24} /></button>
          <img src={images[imgIdx]?.url} alt="" className="lightbox-img" onClick={e => e.stopPropagation()} />
          <div className="lightbox-nav">
            <button onClick={(e) => { e.stopPropagation(); setImgIdx(p => Math.max(0, p-1)); }}><ChevronLeft size={28} /></button>
            <button onClick={(e) => { e.stopPropagation(); setImgIdx(p => Math.min(images.length-1, p+1)); }}><ChevronRight size={28} /></button>
          </div>
        </div>
      )}
    </>
  );
}

function PropertyPageSkeleton() {
  return (
    <div className="property-page" style={{ paddingTop: 'var(--navbar-height)' }}>
      <div className="container">
        <div className="skeleton" style={{ height: 480, borderRadius: 24, marginBottom: 32 }} />
        <TextSkeleton lines={3} />
      </div>
    </div>
  );
}
