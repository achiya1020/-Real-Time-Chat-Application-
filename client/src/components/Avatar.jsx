import React from 'react';

export default function Avatar({ user, size = 44, online = false }) {
  const initials = (user?.name || 'U')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      {user?.avatar ? (
        <img
          src={user.avatar}
          alt={user.name}
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            objectFit: 'cover',
            border: '2px solid #fff',
            boxShadow: '0 2px 8px rgba(15,23,42,0.12)',
          }}
        />
      ) : (
        <div
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: Math.max(12, Math.round(size * 0.36)),
            border: '2px solid #fff',
            boxShadow: '0 2px 8px rgba(15,23,42,0.12)',
          }}
        >
          {initials}
        </div>
      )}
      {online && (
        <span
          title="Online"
          style={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            width: Math.max(10, Math.round(size * 0.25)),
            height: Math.max(10, Math.round(size * 0.25)),
            borderRadius: '50%',
            background: '#10b981',
            border: '2px solid #fff',
          }}
        />
      )}
    </div>
  );
}
