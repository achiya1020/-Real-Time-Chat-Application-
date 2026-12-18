import React, { useState } from 'react';
import {
  Users,
  Home,
  UserPlus,
  PlusSquare,
  Bell,
  Sparkles,
  MessageCircle,
  Search,
  LogOut,
  Settings,
  User,
  Edit3,
  Briefcase,
  ShieldCheck,
  GraduationCap,
  Eye,
  FileText,
  UserCheck,
  X,
} from 'lucide-react';
import Avatar from './Avatar';

export default function Navbar({
  currentUser,
  postsCount = 0,
  activePage,
  onNavigate,
  unreadNotifs,
  searchQuery,
  onSearchSubmit,
  onLogout,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  function go(page) {
    setDrawerOpen(false);
    onNavigate(page);
  }

  return (
    <>
      <header className="navbar">
        <div className="nav-left">
          <div className="nav-brand" onClick={() => go('home')}>
            <div className="nav-brand-badge">
              <Users size={20} />
            </div>
            <div>
              <div className="nav-brand-text">Chat With Everyone</div>
            </div>
          </div>

          <form
            className="nav-search"
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit(searchQuery);
            }}
          >
            <Search size={15} className="nav-search-icon" />
            <input
              type="text"
              placeholder="Search people, students, skills..."
              value={searchQuery}
              onChange={(e) => onSearchSubmit(e.target.value, false)}
            />
          </form>
        </div>

        <div className="nav-right">
          <button
            className={`msg-top-btn ${activePage === 'messages' ? 'active' : ''}`}
            onClick={() => go('messages')}
            title="Encrypted Messages"
          >
            <MessageCircle size={18} />
            <span>Messages</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ padding: '4px 10px 4px 5px', gap: 7, borderRadius: 999 }}
            onClick={() => setDrawerOpen(true)}
            title="Open Profile Side Tab"
          >
            <Avatar user={currentUser} size={30} online />
            <span style={{ fontSize: 12.5, fontWeight: 700 }}>{currentUser.firstName || currentUser.name}</span>
          </button>
        </div>
      </header>

      {/* Bottom Navigation Bar: Home, Network, Post, Notifications, AI Mode */}
      <nav className="bottom-nav">
        <button
          className={`bottom-nav-item ${activePage === 'home' ? 'active' : ''}`}
          onClick={() => go('home')}
        >
          <Home size={20} />
          <span>Home</span>
        </button>

        <button
          className={`bottom-nav-item ${activePage === 'network' ? 'active' : ''}`}
          onClick={() => go('network')}
        >
          <UserPlus size={20} />
          <span>Network</span>
        </button>

        <button
          className={`bottom-nav-item ${activePage === 'post' ? 'active' : ''}`}
          onClick={() => go('post')}
        >
          <PlusSquare size={20} />
          <span>Post</span>
        </button>

        <button
          className={`bottom-nav-item ${activePage === 'notifications' ? 'active' : ''}`}
          onClick={() => go('notifications')}
        >
          <Bell size={20} />
          <span>Notifications</span>
          {unreadNotifs > 0 && <span className="badge-count">{unreadNotifs}</span>}
        </button>

        <button
          className={`bottom-nav-item ai-nav ${activePage === 'ai' ? 'active' : ''}`}
          onClick={() => go('ai')}
        >
          <Sparkles size={20} />
          <span>AI Mode</span>
        </button>
      </nav>

      {/* Slide-out Profile Side Tab (opens when clicking top-right profile pic) */}
      {drawerOpen && (
        <div className="side-drawer-backdrop" onClick={() => setDrawerOpen(false)}>
          <div className="side-drawer" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 15 }}>Your Profile</strong>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setDrawerOpen(false)}
              >
                <X size={15} />
              </button>
            </div>

            <div
              style={{
                borderRadius: 16,
                border: '1px solid var(--border)',
                padding: 16,
                background: 'var(--surface)',
              }}
            >
              <div
                style={{
                  height: 62,
                  margin: '-16px -16px 0 -16px',
                  borderRadius: '16px 16px 0 0',
                  background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                }}
              />
              <div style={{ marginTop: -32, marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <Avatar user={currentUser} size={64} online />
                <span className="chip chip-purple">{currentUser.roleType || 'Student'}</span>
              </div>

              <h3 style={{ margin: '0 0 2px 0', fontSize: 17 }}>{currentUser.name}</h3>
              <p style={{ margin: '0 0 12px 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
                {currentUser.headline || `${currentUser.roleType} | ${currentUser.purpose}`}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: 12.5, marginBottom: 12 }}>
                <div style={{ display: 'flex', gap: 7, alignItems: 'flex-start' }}>
                  <Sparkles size={14} color="#4f46e5" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span><strong>Passion:</strong> {currentUser.passion || `Passionate about ${currentUser.purpose}`}</span>
                </div>
                <div style={{ display: 'flex', gap: 7, alignItems: 'flex-start' }}>
                  <Briefcase size={14} color="#2563eb" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span><strong>Work:</strong> {currentUser.currentPosition || currentUser.roleType || 'Student'}</span>
                </div>
                <div style={{ display: 'flex', gap: 7, alignItems: 'flex-start' }}>
                  <GraduationCap size={14} color="#059669" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span><strong>Education:</strong> {currentUser.educationStatus || 'Add education'}</span>
                </div>
              </div>

              <div className="stat-row">
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)' }}>
                  <Eye size={14} color="#2563eb" /> Profile views
                </span>
                <strong style={{ color: '#2563eb' }}>{currentUser.profileViews || 0}</strong>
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
                <strong style={{ color: '#10b981' }}>{(currentUser.connections || []).length}</strong>
              </div>

              <button
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 12 }}
                onClick={() => go('profile')}
              >
                <User size={15} /> View Profile
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start' }}
                onClick={() => go('settings')}
              >
                <ShieldCheck size={16} color="#10b981" /> Settings, Privacy & Preferences
              </button>
              <button
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start' }}
                onClick={() => go('edit-basic')}
              >
                <Edit3 size={16} color="#7c3aed" /> Edit Basic Details
              </button>
              <button
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start' }}
                onClick={() => go('add-position')}
              >
                <Briefcase size={16} color="#2563eb" /> Add Position
              </button>
              <button
                className="btn btn-danger"
                style={{ justifyContent: 'flex-start', marginTop: 6 }}
                onClick={() => {
                  setDrawerOpen(false);
                  onLogout();
                }}
              >
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
