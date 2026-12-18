import React, { useState } from 'react';
import { ArrowLeft, Save, Plus, Briefcase } from 'lucide-react';
import { apiRequest } from '../utils/api';

export default function EditBasicInfoPage({ currentUser, onUserUpdated, onNavigate }) {
  const [firstName, setFirstName] = useState(currentUser.firstName || '');
  const [lastName, setLastName] = useState(currentUser.lastName || '');
  const [additionalName, setAdditionalName] = useState(currentUser.additionalName || '');
  const [pronunciation, setPronunciation] = useState(currentUser.pronunciation || '');
  const [gender, setGender] = useState(currentUser.gender || '');
  const [headline, setHeadline] = useState(currentUser.headline || '');
  const [currentPosition, setCurrentPosition] = useState(currentUser.currentPosition || '');
  const [passion, setPassion] = useState(currentUser.passion || '');
  const [educationStatus, setEducationStatus] = useState(currentUser.educationStatus || '');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = await apiRequest(`/api/users/${currentUser.id}/basic-info`, {
        method: 'PUT',
        body: JSON.stringify({
          firstName,
          lastName,
          additionalName,
          pronunciation,
          gender,
          headline,
          currentPosition,
          passion,
          educationStatus,
        }),
      });
      onUserUpdated(data.user);
      setSavedMsg('Basic profile info saved successfully!');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('settings')}>
          <ArrowLeft size={14} /> Back to Settings
        </button>
        <button className="btn btn-outline btn-sm" onClick={() => onNavigate('add-position')}>
          <Plus size={14} /> Add Position
        </button>
      </div>

      <h2 style={{ margin: '0 0 6px 0', fontSize: 20 }}>Edit Basic Info</h2>
      <p style={{ margin: '0 0 18px 0', fontSize: 13, color: 'var(--text-soft)' }}>
        Update your name, pronunciation, gender, headline, passion, education, and current position.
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

      <form onSubmit={handleSubmit}>
        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label">First Name *</label>
            <input
              className="input"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Last Name *</label>
            <input
              className="input"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label">Additional Name</label>
            <input
              className="input"
              value={additionalName}
              onChange={(e) => setAdditionalName(e.target.value)}
              placeholder="Middle or preferred name"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Name Pronunciation</label>
            <input
              className="input"
              value={pronunciation}
              onChange={(e) => setPronunciation(e.target.value)}
              placeholder="e.g. Aa-rav Shar-ma"
            />
          </div>
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label">Gender</label>
            <select className="select" value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="">Prefer not to say</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Non-binary">Non-binary</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Education Status</label>
            <input
              className="input"
              value={educationStatus}
              onChange={(e) => setEducationStatus(e.target.value)}
              placeholder="e.g. B.Tech CS, DTU New Delhi"
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Headline</label>
          <input
            className="input"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="e.g. Full-Stack Intern at Qubrik | AI & Cloud Builder"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Passion / About Focus</label>
          <input
            className="input"
            value={passion}
            onChange={(e) => setPassion(e.target.value)}
            placeholder="What drives your work and learning?"
          />
        </div>

        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
            <label className="form-label" style={{ margin: 0 }}>Current Position</label>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate('add-position')}
            >
              <Briefcase size={13} /> + Add New Position
            </button>
          </div>
          <input
            className="input"
            value={currentPosition}
            onChange={(e) => setCurrentPosition(e.target.value)}
            placeholder="e.g. Software Engineering Intern at Qubrik"
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          <Save size={15} /> {saving ? 'Saving...' : 'Save Basic Info'}
        </button>
      </form>
    </div>
  );
}
