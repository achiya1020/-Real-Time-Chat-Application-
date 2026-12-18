import React from 'react';
import { Newspaper, UserPlus, Sparkles } from 'lucide-react';
import Avatar from './Avatar';

export default function NewsWidget({
  news,
  suggestedUsers,
  pendingSentIds,
  onConnect,
  onViewProfile,
  onNavigate,
}) {
  return (
    <aside className="right-rail" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h4 style={{ margin: 0, fontSize: 15, display: 'flex', alignItems: 'center', gap: 7 }}>
            <Newspaper size={16} color="#2563eb" /> Daily Updated News
          </h4>
          <span className="chip chip-green" style={{ fontSize: 10 }}>Live</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {news.map((item) => (
            <div
              key={item.id}
              style={{
                paddingBottom: 10,
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, marginBottom: 3 }}>
                <span style={{ fontSize: 10.5, fontWeight: 700, color: '#2563eb' }}>
                  {item.category}
                </span>
                {item.isFromConnection && (
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#059669' }}>
                    Connection News
                  </span>
                )}
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.35, marginBottom: 3 }}>
                {item.title}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-soft)' }}>
                {item.source} • {item.summary}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h4 style={{ margin: 0, fontSize: 15 }}>People You May Connect</h4>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('network')}
          >
            All
          </button>
        </div>

        {suggestedUsers.length === 0 ? (
          <p style={{ fontSize: 12.5, color: 'var(--text-soft)', margin: 0 }}>
            You are connected with everyone here!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {suggestedUsers.slice(0, 4).map((person) => {
              const isPending = pendingSentIds.includes(person.id);
              return (
                <div key={person.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ cursor: 'pointer' }} onClick={() => onViewProfile(person.id)}>
                    <Avatar user={person} size={38} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{ fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                      onClick={() => onViewProfile(person.id)}
                    >
                      {person.name}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: 'var(--text-soft)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {person.roleType} • {person.headline}
                    </div>
                  </div>
                  <button
                    className={`btn btn-sm ${isPending ? 'btn-secondary' : 'btn-outline'}`}
                    disabled={isPending}
                    onClick={() => onConnect(person.id)}
                  >
                    <UserPlus size={13} />
                    {isPending ? 'Sent' : 'Follow'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, #1e1b4b, #4338ca)',
          color: '#fff',
          cursor: 'pointer',
        }}
        onClick={() => onNavigate('ai')}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <Sparkles size={18} color="#38bdf8" />
          <strong>Chat With Everyone AI</strong>
        </div>
        <p style={{ margin: 0, fontSize: 12, color: '#e0e7ff' }}>
          Open AI Mode or AI Voice Mode for resume reviews, internship tips, and mock interviews.
        </p>
      </div>
    </aside>
  );
}
