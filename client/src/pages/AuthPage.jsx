import React, { useState } from 'react';
import {
  Users,
  ArrowRight,
  ArrowLeft,
  Plus,
  X,
  CheckCircle2,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { SKILLS_CATALOG, PROGRAMMING_LANGUAGES } from '../data/skills';

const PURPOSES = [
  'Gain Connections',
  'Career Growth',
  'Seeking Internship',
  'Hiring & Recruiting',
  'Knowledge & Mentorship',
];

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [step, setStep] = useState(1); // 1 = account details, 2 = profile setup
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Sign in state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Sign up Step 1
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [dob, setDob] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Sign up Step 2
  const [roleType, setRoleType] = useState('Student');
  const [purpose, setPurpose] = useState('Seeking Internship');
  const [educationStatus, setEducationStatus] = useState('');
  const [skillQuery, setSkillQuery] = useState('');
  const [skills, setSkills] = useState([]);
  const [programmingLanguages, setProgrammingLanguages] = useState(['JavaScript', 'Python']);

  const filteredSkills = skillQuery.trim()
    ? SKILLS_CATALOG.filter(
        (s) => s.toLowerCase().includes(skillQuery.trim().toLowerCase()) && !skills.includes(s)
      ).slice(0, 8)
    : [];

  function addSkill(skill) {
    if (!skills.includes(skill)) {
      setSkills((prev) => [...prev, skill]);
    }
    setSkillQuery('');
  }

  function removeSkill(skill) {
    setSkills((prev) => prev.filter((s) => s !== skill));
  }

  function toggleLang(lang) {
    setProgrammingLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  }

  async function handleSignIn(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      onAuthSuccess(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleNextStep(e) {
    e.preventDefault();
    setError('');
    if (!name.trim() || !age || !dob || !email.trim() || !password) {
      setError('Please fill in Name, Age, Date of Birth, Email, and Password.');
      return;
    }
    setStep(2);
  }

  async function handleSignUpSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name,
          age,
          dob,
          email,
          password,
          roleType,
          purpose,
          educationStatus,
          skills,
          programmingLanguages,
        }),
      });
      onAuthSuccess(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="brand-lockup" style={{ justifyContent: 'center', marginBottom: 22 }}>
          <div className="brand-icon-box" style={{ width: 48, height: 48, borderRadius: 14 }}>
            <Users size={25} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: '-0.02em' }}>
              Chat With Everyone
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-soft)', fontWeight: 500 }}>
              Chat with style
            </div>
          </div>
        </div>

          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${mode === 'signin' ? 'active' : ''}`}
              onClick={() => {
                setMode('signin');
                setError('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-tab ${mode === 'signup' ? 'active' : ''}`}
              onClick={() => {
                setMode('signup');
                setStep(1);
                setError('');
              }}
            >
              Create Account
            </button>
          </div>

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

          {mode === 'signin' ? (
            <form onSubmit={handleSignIn}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  className="input"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  className="input"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', padding: 11 }}
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In'}
                <ArrowRight size={16} />
              </button>
            </form>
          ) : step === 1 ? (
            <form onSubmit={handleNextStep}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', marginBottom: 10 }}>
                Step 1 of 2 — Account Details
              </div>

              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  className="input"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Akshaya Kumar"
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Age</label>
                  <input
                    className="input"
                    type="number"
                    min="13"
                    max="100"
                    required
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="21"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Date of Birth</label>
                  <input
                    className="input"
                    type="date"
                    required
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  className="input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  className="input"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: 11 }}>
                Next: Profile Setup <ArrowRight size={16} />
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignUpSubmit}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', marginBottom: 10 }}>
                Step 2 of 2 — Profile, Purpose & Skills
              </div>

              <div className="form-group">
                <label className="form-label">Are you a Student or Professional?</label>
                <div className="form-row-2">
                  {['Student', 'Professional'].map((r) => (
                    <button
                      key={r}
                      type="button"
                      className={`btn ${roleType === r ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setRoleType(r)}
                    >
                      {roleType === r && <CheckCircle2 size={15} />}
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">What purpose are you using Chat With Everyone for?</label>
                <select
                  className="select"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                >
                  {PURPOSES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Education Status</label>
                <input
                  className="input"
                  type="text"
                  required
                  value={educationStatus}
                  onChange={(e) => setEducationStatus(e.target.value)}
                  placeholder="e.g. B.Tech Computer Science, 3rd Year"
                />
              </div>

              <div className="form-group" style={{ position: 'relative' }}>
                <label className="form-label">Skills (type to search & tap to add)</label>
                <input
                  className="input"
                  type="text"
                  value={skillQuery}
                  onChange={(e) => setSkillQuery(e.target.value)}
                  placeholder="Type a skill e.g. React, Python, System Design..."
                />
                {filteredSkills.length > 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      background: '#fff',
                      border: '1px solid var(--border)',
                      borderRadius: 10,
                      boxShadow: '0 8px 20px rgba(15,23,42,0.12)',
                      zIndex: 20,
                      maxHeight: 160,
                      overflowY: 'auto',
                    }}
                  >
                    {filteredSkills.map((s) => (
                      <div
                        key={s}
                        onClick={() => addSkill(s)}
                        style={{
                          padding: '8px 12px',
                          fontSize: 13,
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          borderBottom: '1px solid #f1f5f9',
                        }}
                      >
                        <span>{s}</span>
                        <Plus size={14} color="#2563eb" />
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {skills.map((s) => (
                    <span key={s} className="chip">
                      {s}
                      <button type="button" className="chip-remove" onClick={() => removeSkill(s)}>
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Programming Languages</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {PROGRAMMING_LANGUAGES.slice(0, 12).map((lang) => {
                    const selected = programmingLanguages.includes(lang);
                    return (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => toggleLang(lang)}
                        className={`chip ${selected ? 'chip-purple' : ''}`}
                        style={{
                          border: '1px solid var(--border)',
                          background: selected ? '#f5f3ff' : '#fff',
                          color: selected ? '#6d28d9' : 'var(--text-muted)',
                        }}
                      >
                        {lang}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setStep(1)}
                >
                  <ArrowLeft size={15} /> Back
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1, padding: 11 }}
                  disabled={loading}
                >
                  {loading ? 'Creating Account...' : 'Complete Sign Up & Enter App'}
                </button>
              </div>
            </form>
          )}
      </div>
    </div>
  );
}
