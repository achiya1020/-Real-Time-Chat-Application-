import React from 'react';
import { Bell, Check, X, CheckCheck } from 'lucide-react';
import Avatar from '../components/Avatar';

export default function NotificationsPage({
  notifications,
  onRespondRequest,
  onMarkAllRead,
  onViewProfile,
}) {
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 19, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Bell size={19} color="#2563eb" /> Notifications
        </h2>
        <button className="btn btn-secondary btn-sm" onClick={onMarkAllRead}>
          <CheckCheck size={14} /> Mark all read
        </button>
      </div>

      {notifications.length === 0 ? (
        <p style={{ color: 'var(--text-soft)', fontSize: 13.5, margin: 0 }}>
          No notifications right now. Connect with people or post updates to see live activity!
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {notifications.map((n) => (
            <div
              key={n.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '12px 14px',
                borderRadius: 12,
                border: '1px solid var(--border)',
                background: n.read ? '#fff' : '#eff6ff',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{ cursor: 'pointer' }}
                  onClick={() => n.sender && onViewProfile(n.sender.id)}
                >
                  <Avatar user={n.sender || { name: 'U' }} size={42} />
                </div>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: n.read ? 500 : 700 }}>{n.message}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-soft)' }}>
                    {new Date(n.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>

              {n.type === 'connection_request' && n.status === 'pending' ? (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => onRespondRequest(n.id, 'accept')}
                  >
                    <Check size={14} /> Accept
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => onRespondRequest(n.id, 'decline')}
                  >
                    <X size={14} /> Decline
                  </button>
                </div>
              ) : n.type === 'connection_request' ? (
                <span className={`chip ${n.status === 'accepted' ? 'chip-green' : ''}`}>
                  {n.status === 'accepted' ? 'Connected' : 'Declined'}
                </span>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
