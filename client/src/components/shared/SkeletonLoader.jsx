import React from 'react';

export function PropertyCardSkeleton() {
  return (
    <div className="prop-skeleton">
      <div className="skeleton prop-skeleton-img" />
      <div style={{ padding: '4px 0' }}>
        <div className="skeleton" style={{ height: 12, width: '50%', marginBottom: 8 }} />
        <div className="skeleton" style={{ height: 16, width: '85%', marginBottom: 8 }} />
        <div className="skeleton" style={{ height: 12, width: '60%', marginBottom: 14 }} />
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div className="skeleton" style={{ height: 20, width: '30%' }} />
          <div className="skeleton" style={{ height: 20, width: '20%' }} />
        </div>
      </div>
      <style>{`
        .prop-skeleton-img {
          aspect-ratio: 4/3;
          border-radius: 16px;
          margin-bottom: 14px;
        }
      `}</style>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div className="skeleton" style={{ width: 44, height: 44, borderRadius: '50%', flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div className="skeleton" style={{ height: 14, width: '60%', marginBottom: 6 }} />
        <div className="skeleton" style={{ height: 12, width: '40%' }} />
      </div>
    </div>
  );
}

export function TextSkeleton({ lines = 3, lastWidth = '60%' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="skeleton"
          style={{ height: 14, width: i === lines - 1 ? lastWidth : '100%' }}
        />
      ))}
    </div>
  );
}
