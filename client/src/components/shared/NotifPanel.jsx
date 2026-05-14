import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Bell, Check, CheckCheck } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import useUIStore from '../../store/uiStore';
import './NotifPanel.css';

export default function NotifPanel() {
  const { toggleNotifPanel } = useUIStore();
  const qc = useQueryClient();

  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get('/users/notifications').then(r => r.data.data),
  });

  const markAll = useMutation({
    mutationFn: () => api.patch('/users/notifications/all/read'),
    onSuccess: () => qc.invalidateQueries(['notifications']),
  });

  const notifications = data?.notifications || [];

  return (
    <AnimatePresence>
      <motion.div
        className="notif-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={toggleNotifPanel}
      />
      <motion.aside
        className="notif-panel"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <div className="notif-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bell size={20} />
            <h3>Notifications</h3>
            {data?.unreadCount > 0 && (
              <span className="badge badge-primary">{data.unreadCount}</span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {data?.unreadCount > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={() => markAll.mutate()}>
                <CheckCheck size={15} /> Mark all read
              </button>
            )}
            <button className="btn btn-icon btn-ghost" onClick={toggleNotifPanel}>
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="notif-list">
          {notifications.length === 0 ? (
            <div className="notif-empty">
              <Bell size={40} className="notif-empty-icon" />
              <p>All caught up! No new notifications.</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div key={n._id} className={`notif-item ${!n.isRead ? 'unread' : ''}`}>
                <div className="notif-icon">{getNotifEmoji(n.type)}</div>
                <div className="notif-content">
                  <p className="notif-title">{n.title}</p>
                  <p className="notif-message">{n.message}</p>
                  <p className="notif-time">{timeAgo(n.createdAt)}</p>
                </div>
                {!n.isRead && <div className="notif-unread-dot" />}
              </div>
            ))
          )}
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}

function getNotifEmoji(type) {
  const map = {
    booking_confirmed: '✅', booking_cancelled: '❌', payment_received: '💰',
    new_message: '💬', circle_invite: '👥', review_posted: '⭐',
    loyalty_upgrade: '🏆', system: 'ℹ️',
  };
  return map[type] || '🔔';
}

function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}
