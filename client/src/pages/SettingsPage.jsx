import React, { useState } from 'react';
import { Settings, UserCog, Briefcase, Lock, ChevronRight, Save, Award } from 'lucide-react';
import { apiRequest } from '../utils/api';

export default function SettingsPage({ currentUser, onUserUpdated, onNavigate }) {
  const [name, setName] = useState(currentUser.name || '');
  const [location, setLocation] = useState(currentUser.location || '');
  const [industry, setIndustry] = useState(currentUser.industry || '');
  const [e2eeEnabled, setE2eeEnabled] = useState(currentUser.e2eeEnabled !== false);
  const [chatLockPassword, setChatLockPassword] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  async function handleSavePreferences(e) {
    e.preventDefault();
    const data = await apiRequest(`/api/users/${currentUser.id}/preferences`, {
      method: 'PUT',
      body: JSON.stringify({
        name,
        location,
        industry,
        e2eeEnabled,
        chatLockPassword,
      }),
    });
    onUserUpdated(data.user);
    setChatLockPassword('');
    setSavedMsg('Account preferences & privacy settings saved!');
    setTimeout(() => setSavedMsg(''), 3000);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card">
        <h2 style={{ margin: '0 0 6px 0', fontSize: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Settings size={20} color="#2563eb" /> Settings & Account Preferences
        </h2>
        <p style={{ margin: '0 0 18px 0', fontSize: 13, color: 'var(--text-soft)' }}>
          Manage your account preferences, basic profile info, work positions, and chat privacy.
        </p>

        {savedMsg && (
          <div
            style={{
              background: '#ecfdf5',
              color: '#047857',
              padding: '10px 14px',
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 600,
              marginBottom: 14,
            }}
          >
            {savedMsg}
          </div>
        )}

        <form onSubmit={handleSavePreferences}>
          <div className="form-group">
            <label className="form-label">Display Name</label>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label">Location</label>
              <input
                className="input"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. New Delhi, India"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Industry</label>
              <input
                className="input"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g. Software Development"
              />
            </div>
          </div>

          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: 'var(--surface-alt)',
              border: '1px solid var(--border)',
              marginBottom: 14,
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 600, fontSize: 13.5 }}>
              <input
                type="checkbox"
                checked={e2eeEnabled}
                onChange={(e) => setE2eeEnabled(e.target.checked)}
              />
              <Lock size={15} color="#10b981" />
              Enable 1-to-1 End-to-End Message Encryption (AES-GCM)
            </label>

            <div className="form-group" style={{ marginTop: 12, marginBottom: 0 }}>
              <label className="form-label">
                Hidden / Locked Chat Password{' '}
                {currentUser.hasChatLockPassword ? '(Configured — enter new to change)' : '(Not set yet)'}
              </label>
              <input
                className="input"
                type="password"
                value={chatLockPassword}
                onChange={(e) => setChatLockPassword(e.target.value)}
                placeholder="Set or update password for Hidden Chats"
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary">
            <Save size={15} /> Save Account Preferences
          </button>
        </form>
      </div>

      {/* Navigation Tiles to Sub-Pages */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h3 style={{ margin: '0 0 4px 0', fontSize: 16 }}>Profile & Career Sections</h3>

        <button
          className="btn btn-secondary"
          style={{ justifyContent: 'space-between', padding: '14px 16px' }}
          onClick={() => onNavigate('edit-basic')}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <UserCog size={18} color="#2563eb" />
            <span>
              <strong>Edit Basic Info</strong>
              <span style={{ display: 'block', fontSize: 12, fontWeight: 400, color: 'var(--text-soft)', textAlign: 'left' }}>
                First name, Last name, Additional name, Pronunciation, Gender, Headline & Current position
              </span>
            </span>
          </span>
          <ChevronRight size={18} />
        </button>

        <button
          className="btn btn-secondary"
          style={{ justifyContent: 'space-between', padding: '14px 16px' }}
          onClick={() => onNavigate('add-position')}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Briefcase size={18} color="#7c3aed" />
            <span>
              <strong>Add Position</strong>
              <span style={{ display: 'block', fontSize: 12, fontWeight: 400, color: 'var(--text-soft)', textAlign: 'left' }}>
                Job title, Organization, Location type, Employment type, Source, Dates & Real-time Skills
              </span>
            </span>
          </span>
          <ChevronRight size={18} />
        </button>

        <button
          className="btn btn-secondary"
          style={{ justifyContent: 'space-between', padding: '14px 16px' }}
          onClick={() => onNavigate('profile')}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Award size={18} color="#059669" />
            <span>
              <strong>Resume & Certificates</strong>
              <span style={{ display: 'block', fontSize: 12, fontWeight: 400, color: 'var(--text-soft)', textAlign: 'left' }}>
                Upload and manage your Resume/CV and verified Certificates
              </span>
            </span>
          </span>
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
