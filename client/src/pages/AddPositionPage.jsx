import React, { useState } from 'react';
import { ArrowLeft, Save, Plus, X } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { SKILLS_CATALOG, MONTHS, YEARS } from '../data/skills';

export default function AddPositionPage({ currentUser, onUserUpdated, onNavigate }) {
  const [jobTitle, setJobTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [location, setLocation] = useState('');
  const [locationType, setLocationType] = useState('On-site');
  const [employmentType, setEmploymentType] = useState('Internship');
  const [jobSource, setJobSource] = useState('LinkedIn');
  const [currentlyWorking, setCurrentlyWorking] = useState(true);
  const [startMonth, setStartMonth] = useState('December');
  const [startYear, setStartYear] = useState('2026');
  const [endMonth, setEndMonth] = useState('');
  const [endYear, setEndYear] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Real-time spelling-based autocomplete suggestions
  const suggestions = skillInput.trim()
    ? SKILLS_CATALOG.filter(
        (s) =>
          s.toLowerCase().includes(skillInput.trim().toLowerCase()) && !skills.includes(s)
      )
    : [];

  function handleAddSkill(skill) {
    if (!skills.includes(skill)) {
      setSkills((prev) => [...prev, skill]);
    }
    setSkillInput('');
  }

  function handleRemoveSkill(skill) {
    setSkills((prev) => prev.filter((s) => s !== skill));
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    if (!jobTitle.trim() || !organization.trim()) {
      setError('Job Title and Organization are required.');
      return;
    }
    setSaving(true);
    try {
      const data = await apiRequest(`/api/users/${currentUser.id}/positions`, {
        method: 'POST',
        body: JSON.stringify({
          jobTitle,
          organization,
          location,
          locationType,
          employmentType,
          jobSource,
          currentlyWorking,
          startMonth,
          startYear,
          endMonth: currentlyWorking ? '' : endMonth,
          endYear: currentlyWorking ? '' : endYear,
          skills,
        }),
      });
      onUserUpdated(data.user);
      onNavigate('profile');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card">
      <div style={{ marginBottom: 14 }}>
        <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('edit-basic')}>
          <ArrowLeft size={14} /> Back
        </button>
      </div>

      <h2 style={{ margin: '0 0 6px 0', fontSize: 20 }}>Add Position / Experience</h2>
      <p style={{ margin: '0 0 18px 0', fontSize: 13, color: 'var(--text-soft)' }}>
        Add your internship, apprenticeship, freelance, or full-time role details.
      </p>

      {error && (
        <div
          style={{
            background: '#fee2e2',
            color: '#b91c1c',
            padding: '10px 12px',
            borderRadius: 10,
            fontSize: 13,
            marginBottom: 14,
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="form-group">
          <label className="form-label">Job Title *</label>
          <input
            className="input"
            required
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            placeholder="e.g. Software Engineering Intern"
          />
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label">Organization / Company *</label>
            <input
              className="input"
              required
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="e.g. Qubrik"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Location</label>
            <input
              className="input"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. New Delhi, India"
            />
          </div>
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label">Location Type</label>
            <select
              className="select"
              value={locationType}
              onChange={(e) => setLocationType(e.target.value)}
            >
              <option value="On-site">On-site</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Remote">Remote</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Employment Type</label>
            <select
              className="select"
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value)}
            >
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Self-employed">Self-employed</option>
              <option value="Freelance">Freelance</option>
              <option value="Internship">Internship</option>
              <option value="Apprenticeship">Apprenticeship</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Where did you find this job?</label>
          <select
            className="select"
            value={jobSource}
            onChange={(e) => setJobSource(e.target.value)}
          >
            <option value="LinkedIn">LinkedIn</option>
            <option value="Company Website">Company Website</option>
            <option value="Indeed">Indeed</option>
            <option value="Other Job Portal">Other Job Portal</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Currently Working Checkbox */}
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 12,
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            marginBottom: 14,
          }}
        >
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: 13.5, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={currentlyWorking}
              onChange={(e) => setCurrentlyWorking(e.target.checked)}
            />
            I am currently working in this role
          </label>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>
            {currentlyWorking
              ? 'Checked: Start Month & Start Year are highlighted.'
              : 'Unchecked: Start Month, Start Year, End Month & End Year are highlighted.'}
          </div>
        </div>

        {/* Start Date (always highlighted) */}
        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label" style={{ color: '#1d4ed8' }}>
              Start Month (Highlighted)
            </label>
            <select
              className="select input-highlighted"
              value={startMonth}
              onChange={(e) => setStartMonth(e.target.value)}
            >
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" style={{ color: '#1d4ed8' }}>
              Start Year (Highlighted)
            </label>
            <select
              className="select input-highlighted"
              value={startYear}
              onChange={(e) => setStartYear(e.target.value)}
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* End Date (highlighted only when unchecked, disabled when currentlyWorking is checked) */}
        <div className="form-row-2">
          <div className="form-group">
            <label
              className="form-label"
              style={{ color: currentlyWorking ? '#94a3b8' : '#1d4ed8' }}
            >
              End Month {currentlyWorking ? '(Present)' : '(Highlighted)'}
            </label>
            <select
              disabled={currentlyWorking}
              className={`select ${currentlyWorking ? 'input-disabled' : 'input-highlighted'}`}
              value={currentlyWorking ? '' : endMonth}
              onChange={(e) => setEndMonth(e.target.value)}
            >
              <option value="">{currentlyWorking ? 'Present' : 'Select Month'}</option>
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label
              className="form-label"
              style={{ color: currentlyWorking ? '#94a3b8' : '#1d4ed8' }}
            >
              End Year {currentlyWorking ? '(Present)' : '(Highlighted)'}
            </label>
            <select
              disabled={currentlyWorking}
              className={`select ${currentlyWorking ? 'input-disabled' : 'input-highlighted'}`}
              value={currentlyWorking ? '' : endYear}
              onChange={(e) => setEndYear(e.target.value)}
            >
              <option value="">{currentlyWorking ? 'Present' : 'Select Year'}</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Real-time Skill Spelling Autocomplete */}
        <div className="form-group" style={{ position: 'relative' }}>
          <label className="form-label">
            Add Skills (Type spelling — matching real-time skills appear to tap & add)
          </label>
          <input
            className="input"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            placeholder="Start typing a skill e.g. Reac, Pyth, Dock, Cryp..."
          />
          {suggestions.length > 0 && (
            <div
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                background: '#fff',
                border: '1px solid var(--border)',
                borderRadius: 12,
                boxShadow: '0 12px 28px rgba(15,23,42,0.14)',
                zIndex: 25,
                maxHeight: 200,
                overflowY: 'auto',
              }}
            >
              {suggestions.map((s) => (
                <div
                  key={s}
                  onClick={() => handleAddSkill(s)}
                  style={{
                    padding: '9px 14px',
                    fontSize: 13.5,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid #f1f5f9',
                  }}
                >
                  <span>{s}</span>
                  <span style={{ color: '#2563eb', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Plus size={14} /> Tap to add
                  </span>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
            {skills.map((s) => (
              <span key={s} className="chip">
                {s}
                <button type="button" className="chip-remove" onClick={() => handleRemoveSkill(s)}>
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          <Save size={15} /> {saving ? 'Saving Position...' : 'Save Position Details'}
        </button>
      </form>
    </div>
  );
}
