import React from 'react';
import {
  Briefcase,
  GraduationCap,
  Eye,
  FileText,
  Settings,
  Sparkles,
  UserCheck,
  Edit3,
  Plus,
  ShieldCheck,
  User,
} from 'lucide-react';
import Avatar from './Avatar';

export default function LeftProfileCard({ user, postsCount, onNavigate }) {
  if (!user) return null;

  return (
    <aside className="left-rail">
      <div className="card">
        <div className="profile-banner" />
        <div className="profile-avatar-wrap">
          <div style={{ cursor: 'pointer' }} onClick={() => onNavigate('profile')}>
            <Avatar user={user} size={68} online />
          </div>
          <span className="chip chip-purple">{user.roleType || 'Student'}</span>
        </div>

        <h3
          style={{ margin: '0 0 2px 0', fontSize: 16, fontWeight: 700, cursor: 'pointer' }}
          onClick={() => onNavigate('profile')}
        >
          {user.name}
        </h3>
        <p style={{ margin: '0 0 10px 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
          {user.headline || user.purpose}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12 }}>
            <Sparkles size={14} color="#4f46e5" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>Passion:</strong> {user.passion || 'Connecting & building impactful tech'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12 }}>
            <Briefcase size={14} color="#2563eb" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>Work:</strong> {user.currentPosition || 'Open to opportunities'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12 }}>
            <GraduationCap size={14} color="#059669" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>Education:</strong> {user.educationStatus || 'Add education details'}
            </span>
          </div>
        </div>

        <div className="stat-row">
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)' }}>
            <Eye size={14} color="#2563eb" /> Profile views
          </span>
          <strong style={{ color: '#2563eb' }}>{user.profileViews || 0}</strong>
        </div>

        <div className="stat-row">
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)' }}>
            <FileText size={14} color="#7c3aed" /> Posts shared
          </span>
          <strong style={{ color: '#7c3aed' }}>{postsCount}</strong>
        </div>

        <div className="stat-row">
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)' }}>
            <UserCheck size={14} color="#10b981" /> Connections
          </span>
          <strong style={{ color: '#10b981' }}>{(user.connections || []).length}</strong>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 12 }}>
          <button
            className="btn btn-primary btn-sm"
            style={{ width: '100%' }}
            onClick={() => onNavigate('profile')}
          >
            <User size={14} /> View Profile & Resume
          </button>
          <button
            className="btn btn-secondary btn-sm"
            style={{ width: '100%' }}
            onClick={() => onNavigate('settings')}
          >
            <ShieldCheck size={14} color="#2563eb" /> Settings, Privacy & Preferences
          </button>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate('edit-basic')}
            >
              <Edit3 size={13} /> Edit Info
            </button>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate('add-position')}
            >
              <Plus size={13} /> Position
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
