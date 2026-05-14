import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { SlidersHorizontal, Map, Grid, Search, X } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import api from '../lib/api';
import PropertyCard from '../components/property/PropertyCard';
import { PropertyCardSkeleton } from '../components/shared/SkeletonLoader';
import './ExplorePage.css';

const AMENITIES = ['wifi','pool','gym','kitchen','parking','air-conditioning','hot-tub','fireplace','workspace','pets-allowed','breakfast-included'];
const CATEGORIES = ['beachfront','mountain','city','cabin','treehouse','villa','tropical','castle','farm','ski','island','historic'];

export default function ExplorePage() {
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('grid');

  const filters = {
    search: params.get('search') || '',
    category: params.get('category') || '',
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || '',
    maxGuests: params.get('maxGuests') || '',
    amenities: params.get('amenities') || '',
    instantBook: params.get('instantBook') === 'true',
    checkIn: params.get('checkIn') || '',
    checkOut: params.get('checkOut') || '',
  };

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  const clearFilters = () => setParams({});

  const hasFilters = Object.values(filters).some(Boolean);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteQuery({
    queryKey: ['properties', filters],
    queryFn: ({ pageParam = 1 }) =>
      api.get('/properties', { params: { ...filters, page: pageParam, limit: 12 } }).then(r => r.data.data),
    getNextPageParam: (last) => last.pagination.page < last.pagination.pages ? last.pagination.page + 1 : undefined,
  });

  const properties = data?.pages.flatMap(p => p.properties) || [];
  const total = data?.pages[0]?.pagination?.total || 0;

  return (
    <>
      <Helmet><title>Explore Stays — Stayvynix</title></Helmet>
      <div className="explore-page">
        {/* Toolbar */}
        <div className="explore-toolbar">
          <div className="explore-toolbar-inner container">
            <div className="explore-search-wrap">
              <Search size={16} className="explore-search-icon" />
              <input
                className="explore-search"
                placeholder="Search destinations..."
                value={filters.search}
                onChange={(e) => setFilter('search', e.target.value)}
              />
            </div>

            <div className="explore-cats">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  className={`chip ${filters.category === cat ? 'active' : ''}`}
                  onClick={() => setFilter('category', filters.category === cat ? '' : cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="explore-actions">
              {hasFilters && (
                <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
                  <X size={14} /> Clear
                </button>
              )}
              <button className={`btn btn-secondary btn-sm ${showFilters ? 'active-btn' : ''}`} onClick={() => setShowFilters(p => !p)}>
                <SlidersHorizontal size={16} /> Filters
              </button>
              <button className={`btn btn-icon btn-secondary ${viewMode === 'grid' ? 'active-btn' : ''}`} onClick={() => setViewMode('grid')}>
                <Grid size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Filter panel */}
        {showFilters && (
          <motion.div className="filter-panel" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}>
            <div className="container filter-panel-inner">
              <div className="filter-group">
                <label className="input-label">Price range / night</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input className="input" style={{ width: 120 }} placeholder="Min $" value={filters.minPrice} onChange={e => setFilter('minPrice', e.target.value)} />
                  <input className="input" style={{ width: 120 }} placeholder="Max $" value={filters.maxPrice} onChange={e => setFilter('maxPrice', e.target.value)} />
                </div>
              </div>
              <div className="filter-group">
                <label className="input-label">Guests</label>
                <input className="input" style={{ width: 120 }} type="number" min={1} placeholder="Max guests" value={filters.maxGuests} onChange={e => setFilter('maxGuests', e.target.value)} />
              </div>
              <div className="filter-group">
                <label className="input-label">Amenities</label>
                <div className="amenities-chips">
                  {AMENITIES.map(a => {
                    const sel = filters.amenities.split(',').includes(a);
                    return (
                      <button key={a} className={`chip ${sel ? 'active' : ''}`} onClick={() => {
                        const list = filters.amenities ? filters.amenities.split(',') : [];
                        const next = sel ? list.filter(x => x !== a) : [...list, a];
                        setFilter('amenities', next.join(','));
                      }}>{a}</button>
                    );
                  })}
                </div>
              </div>
              <div className="filter-group">
                <label className="input-label">Instant Book</label>
                <label className="toggle-label">
                  <input type="checkbox" checked={filters.instantBook} onChange={e => setFilter('instantBook', e.target.checked)} />
                  <span>Only show instant book</span>
                </label>
              </div>
            </div>
          </motion.div>
        )}

        {/* Results */}
        <div className="container explore-results">
          <div className="explore-results-header">
            <p className="results-count">
              {isLoading ? 'Loading...' : `${total} stays found`}
            </p>
          </div>

          <div className="grid-4">
            {isLoading
              ? Array.from({ length: 12 }).map((_, i) => <PropertyCardSkeleton key={i} />)
              : properties.map((p, i) => <PropertyCard key={p._id} property={p} index={i} />)
            }
          </div>

          {hasNextPage && (
            <div style={{ textAlign: 'center', marginTop: 40 }}>
              <button
                className="btn btn-secondary btn-lg"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? 'Loading...' : 'Load more'}
              </button>
            </div>
          )}

          {!isLoading && properties.length === 0 && (
            <div className="empty-state">
              <p style={{ fontSize: 48 }}>🏜️</p>
              <h3>No properties found</h3>
              <p>Try adjusting your filters or search in a different area.</p>
              <button className="btn btn-primary" onClick={clearFilters}>Clear Filters</button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
