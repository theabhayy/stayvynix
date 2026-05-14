import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MapPin, Star, Heart, Users, Bed } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useUIStore from '../../store/uiStore';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import './PropertyCard.css';

export default function PropertyCard({ property, index = 0 }) {
  const { isAuthenticated, isInWishlist, toggleWishlist: toggleLocal } = useAuthStore();
  const { openAuthModal } = useUIStore();
  const inWishlist = isInWishlist(property._id);

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) { openAuthModal('login'); return; }
    toggleLocal(property._id);
    try {
      await api.post(`/users/wishlist/${property._id}`);
    } catch {
      toggleLocal(property._id); // revert
      toast.error('Failed to update wishlist');
    }
  };

  const primaryImage = property.images?.find((img) => img.isPrimary)?.url || property.images?.[0]?.url;
  const pricePerNight = property.pricing?.perNight || property.pricePerNight;
  const avgRating = property.ratings?.average;
  const reviewCount = property.ratings?.count;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: 'easeOut' }}
    >
      <Link to={`/property/${property._id}`} className="property-card">
        {/* Image */}
        <div className="property-card-img-wrap">
          {primaryImage ? (
            <img src={primaryImage} alt={property.title} className="property-card-img" loading="lazy" />
          ) : (
            <div className="property-card-img-placeholder">
              <span>🏡</span>
            </div>
          )}

          {/* Badges */}
          <div className="property-card-badges">
            {property.isFeatured && <span className="badge badge-warning">✦ Featured</span>}
            {property.instantBook && <span className="badge badge-success">⚡ Instant Book</span>}
          </div>

          {/* Wishlist */}
          <motion.button
            className={`wishlist-btn ${inWishlist ? 'active' : ''}`}
            onClick={handleWishlist}
            whileTap={{ scale: 0.85 }}
            title="Save to wishlist"
          >
            <Heart size={18} fill={inWishlist ? 'currentColor' : 'none'} />
          </motion.button>

          {/* Category chip */}
          <span className="category-overlay-chip">{property.category}</span>
        </div>

        {/* Info */}
        <div className="property-card-info">
          <div className="property-card-location">
            <MapPin size={13} />
            <span>{property.location?.city}, {property.location?.country}</span>
          </div>

          <h3 className="property-card-title">{property.title}</h3>

          <div className="property-card-meta">
            <span className="meta-item">
              <Bed size={13} />
              {property.capacity?.bedrooms} bed{property.capacity?.bedrooms !== 1 ? 's' : ''}
            </span>
            <span className="meta-dot" />
            <span className="meta-item">
              <Users size={13} />
              {property.capacity?.maxGuests} guests
            </span>
          </div>

          <div className="property-card-footer">
            <div className="property-card-price">
              <span className="price-amount">${pricePerNight}</span>
              <span className="price-per"> / night</span>
            </div>

            {avgRating > 0 && (
              <div className="property-card-rating">
                <Star size={13} fill="currentColor" />
                <span>{avgRating.toFixed(1)}</span>
                {reviewCount > 0 && <span className="rating-count">({reviewCount})</span>}
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
