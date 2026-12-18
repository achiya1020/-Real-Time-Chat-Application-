import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  GraduationCap,
  MapPin,
  Award,
  FileText,
  Eye,
  UserPlus,
  MessageCircle,
  Edit3,
  Plus,
  Upload,
  ExternalLink,
  CheckCircle,
  Sparkles,
  BarChart3,
  FolderGit2,
  Star,
  BookOpen,
  MessageSquareQuote,
  Globe,
  Building2,
  Users,
  ArrowRight,
  Trash2,
  X,
} from 'lucide-react';
import Avatar from '../components/Avatar';
import { PostCard } from './HomeFeedPage';
import { apiRequest } from '../utils/api';
import { SKILLS_CATALOG } from '../data/skills';

const ENHANCE_SECTIONS = [
  { id: 'position', label: 'Position', icon: Briefcase },
  { id: 'educations', label: 'Education', icon: GraduationCap },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'skills', label: 'Skills', icon: Sparkles },
  { id: 'featured', label: 'Featured', icon: Star },
  { id: 'certificates', label: 'Licenses & Certificates', icon: Award },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'recommendations', label: 'Recommendations', icon: MessageSquareQuote },
  { id: 'languages', label: 'Languages', icon: Globe },
  { id: 'organizations', label: 'Organizations', icon: Building2 },
  { id: 'influencers', label: 'Influencers', icon: Users },
];

export default function ProfileDetailPage({
  profileUserId,
  currentUser,
  pendingSentIds,
  onConnect,
  onOpenChat,
  onNavigate,
  onUserUpdated,
}) {
  const [profile, setProfile] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [postsCount, setPostsCount] = useState(0);
  const [postImpressions, setPostImpressions] = useState(0);
  const [showAllPosts, setShowAllPosts] = useState(false);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');

  // Certificate inline upload
  const [certTitle, setCertTitle] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certFile, setCertFile] = useState(null);

  // Enhance Profile modal
  const [enhanceOpen, setEnhanceOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('educations');
  const [formData, setFormData] = useState({});
  const [skillSearch, setSkillSearch] = useState('');

  const isOwn = !profileUserId || profileUserId === currentUser.id;
  const targetId = isOwn ? currentUser.id : profileUserId;

  async function loadProfile() {
    setLoading(true);
    try {
      const data = await apiRequest(`/api/users/${targetId}?viewerId=${currentUser.id}`);
      setProfile(data.user);
      setPostsCount(data.postsCount || 0);
      setPostImpressions(data.postImpressions || 0);
      setUserPosts(data.userPosts || []);
      if (isOwn) {
        onUserUpdated(data.user);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setShowAllPosts(false);
    loadProfile();
  }, [targetId]);

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    const data = await apiRequest(`/api/users/${currentUser.id}/upload-avatar`, {
      method: 'POST',
      body: fd,
    });
    setProfile(data.user);
    onUserUpdated(data.user);
    setStatusMsg('Profile photo updated!');
  }

  async function handleResumeUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('resume', file);
    const data = await apiRequest(`/api/users/${currentUser.id}/upload-resume`, {
      method: 'POST',
      body: fd,
    });
    setProfile(data.user);
    onUserUpdated(data.user);
    setStatusMsg('Resume uploaded successfully!');
  }

  async function handleCertUpload(e) {
    e.preventDefault();
    if (!certTitle.trim() && !certFile) return;
    const fd = new FormData();
    fd.append('title', certTitle || 'License / Certificate');
    fd.append('issuer', certIssuer || 'Verified Organization');
    if (certFile) fd.append('certificate', certFile);
    const data = await apiRequest(`/api/users/${currentUser.id}/upload-certificate`, {
      method: 'POST',
      body: fd,
    });
    setProfile(data.user);
    onUserUpdated(data.user);
    setCertTitle('');
    setCertIssuer('');
    setCertFile(null);
    setStatusMsg('License / Certificate added to your profile!');
  }

  async function handleAddSectionItem(e) {
    e.preventDefault();
    if (activeSection === 'position') {
      setEnhanceOpen(false);
      onNavigate('add-position');
      return;
    }
    if (activeSection === 'certificates') {
      await handleCertUpload(e);
      setEnhanceOpen(false);
      return;
    }
    const data = await apiRequest(`/api/users/${currentUser.id}/sections/${activeSection}`, {
      method: 'POST',
      body: JSON.stringify(formData),
    });
    setProfile(data.user);
    onUserUpdated(data.user);
    setFormData({});
    setSkillSearch('');
    setStatusMsg('Profile updated!');
    setEnhanceOpen(false);
  }

  async function handleAddSkillDirect(skillName) {
    const data = await apiRequest(`/api/users/${currentUser.id}/sections/skills`, {
      method: 'POST',
      body: JSON.stringify({ skill: skillName }),
    });
    setProfile(data.user);
    onUserUpdated(data.user);
    setSkillSearch('');
    setStatusMsg(`Added skill: ${skillName}`);
  }

  async function handleDeleteSectionItem(section, itemId) {
    const data = await apiRequest(`/api/users/${currentUser.id}/sections/${section}/${itemId}`, {
      method: 'DELETE',
    });
    setProfile(data.user);
    onUserUpdated(data.user);
  }

  if (loading || !profile) {
    return <div className="card">Loading profile...</div>;
  }

  const isConnected = (currentUser.connections || []).includes(profile.id);
  const isPending = pendingSentIds.includes(profile.id);
  const displayedPosts = showAllPosts ? userPosts : userPosts.slice(0, 1);

  const skillSuggestions = skillSearch.trim()
    ? SKILLS_CATALOG.filter(
        (s) =>
          s.toLowerCase().includes(skillSearch.trim().toLowerCase()) &&
          !(profile.skills || []).includes(s)
      ).slice(0, 8)
    : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {statusMsg && (
        <div
          style={{
            background: '#ecfdf5',
            color: '#047857',
            padding: '10px 14px',
            borderRadius: 12,
            fontSize: 13,
            fontWeight: 600,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>{statusMsg}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ padding: '2px 8px' }}
            onClick={() => setStatusMsg('')}
          >
            <X size={12} />
          </button>
        </div>
      )}

      {/* Profile Header Card with Banner, Pic, Passion, Connections & Enhance Profile */}
      <div className="card">
        <div
          style={{
            height: 120,
            margin: '-18px -18px 0 -18px',
            borderRadius: '16px 16px 0 0',
            background: 'linear-gradient(135deg, #1d4ed8, #7c3aed)',
          }}
        />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginTop: -46,
            marginBottom: 14,
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14 }}>
            <Avatar user={profile} size={90} online />
            {isOwn && (
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={13} /> Change Photo
                <input type="file" accept="image/*" hidden onChange={handleAvatarUpload} />
              </label>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {isOwn ? (
              <>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setActiveSection('educations');
                    setFormData({});
                    setEnhanceOpen(true);
                  }}
                >
                  <Sparkles size={14} /> Enhance Profile
                </button>
                <button className="btn btn-outline btn-sm" onClick={() => onNavigate('edit-basic')}>
                  <Edit3 size={14} /> Edit Info
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('add-position')}>
                  <Plus size={14} /> Add Position
                </button>
              </>
            ) : (
              <>
                {isConnected ? (
                  <button className="btn btn-primary btn-sm" onClick={() => onOpenChat(profile.id)}>
                    <MessageCircle size={14} /> Message
                  </button>
                ) : (
                  <button
                    className={`btn btn-sm ${isPending ? 'btn-secondary' : 'btn-primary'}`}
                    disabled={isPending}
                    onClick={() => onConnect(profile.id)}
                  >
                    <UserPlus size={14} />
                    {isPending ? 'Request Sent' : 'Follow / Connect'}
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <h2 style={{ margin: 0, fontSize: 22 }}>{profile.name}</h2>
          {profile.pronunciation && (
            <span style={{ fontSize: 12.5, color: 'var(--text-soft)' }}>
              ({profile.pronunciation})
            </span>
          )}
          <span className="chip chip-purple">{profile.roleType}</span>
          <span className="chip chip-green">{profile.purpose}</span>
        </div>

        <p style={{ margin: '6px 0 6px 0', fontSize: 14.5, color: 'var(--text-muted)' }}>
          {profile.headline}
        </p>

        <div style={{ fontSize: 13, color: '#4f46e5', fontWeight: 600, marginBottom: 10 }}>
          <Sparkles size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          Passion: {profile.passion || `Passionate about ${profile.purpose}`}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: 12.5, color: 'var(--text-soft)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <MapPin size={14} /> {profile.location || 'India'}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <GraduationCap size={14} /> {profile.educationStatus || 'Education not specified'}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#2563eb' }}>
            <Users size={14} /> <strong>{(profile.connections || []).length}</strong> Connections
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Eye size={14} color="#2563eb" /> <strong>{profile.profileViews || 0}</strong> Profile views
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <FileText size={14} color="#7c3aed" /> <strong>{postsCount}</strong> Posts
          </span>
        </div>
      </div>

      {/* Posts Section: Shows Latest 1 Post + "Show all posts" Button */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={17} color="#7c3aed" /> Activity & Posts ({postsCount})
          </h3>
          {isOwn && (
            <button className="btn btn-outline btn-sm" onClick={() => onNavigate('post')}>
              <Plus size={14} /> Create Post
            </button>
          )}
        </div>

        {userPosts.length === 0 ? (
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-soft)' }}>
            No posts shared yet.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {displayedPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                currentUser={currentUser}
                onViewProfile={() => {}}
                onPostUpdated={(updated) =>
                  setUserPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
                }
                onPostCreated={(created) => setUserPosts((prev) => [created, ...prev])}
              />
            ))}

            {userPosts.length > 1 && (
              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%' }}
                onClick={() => setShowAllPosts((s) => !s)}
              >
                {showAllPosts
                  ? 'Show less'
                  : `Show all posts (${userPosts.length})`}
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Post Impressions & Profile Analytics Card */}
      <div className="card">
        <h3 style={{ margin: '0 0 12px 0', fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <BarChart3 size={17} color="#2563eb" /> Impressions & Analytics
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
          <div style={{ padding: 12, borderRadius: 12, background: '#eff6ff', border: '1px solid #bfdbfe' }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#1d4ed8' }}>{postImpressions}</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#1e3a8a' }}>Post Impressions</div>
            <div style={{ fontSize: 11, color: 'var(--text-soft)' }}>Total reach across your posts</div>
          </div>
          <div style={{ padding: 12, borderRadius: 12, background: '#f5f3ff', border: '1px solid #ddd6fe' }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#6d28d9' }}>{profile.profileViews || 0}</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#4c1d95' }}>Profile Views</div>
            <div style={{ fontSize: 11, color: 'var(--text-soft)' }}>People who viewed your profile</div>
          </div>
          <div style={{ padding: 12, borderRadius: 12, background: '#ecfdf5', border: '1px solid #a7f3d0' }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#047857' }}>{(profile.connections || []).length}</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#065f46' }}>Connections</div>
            <div style={{ fontSize: 11, color: 'var(--text-soft)' }}>Active network connections</div>
          </div>
        </div>
      </div>

      {/* Licenses, Certificates & Resume */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Award size={17} color="#059669" /> Licenses, Certificates & Resume
          </h3>
          {isOwn && (
            <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> Upload Resume
              <input type="file" accept=".pdf,.doc,.docx,.png,.jpg" hidden onChange={handleResumeUpload} />
            </label>
          )}
        </div>

        <div
          style={{
            padding: 12,
            borderRadius: 12,
            background: 'var(--surface-alt)',
            border: '1px solid var(--border)',
            marginBottom: 14,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileText size={18} color="#2563eb" />
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>
                {profile.resume ? profile.resume.name : 'No resume uploaded yet'}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-soft)' }}>
                Professional Resume / CV
              </div>
            </div>
          </div>
          {profile.resume?.url && (
            <a href={profile.resume.url} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
              Open <ExternalLink size={13} />
            </a>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {(profile.certificates || []).length === 0 ? (
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-soft)' }}>
              No licenses or certificates posted yet.
            </p>
          ) : (
            (profile.certificates || []).map((cert) => (
              <div
                key={cert.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <CheckCircle size={16} color="#10b981" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{cert.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>
                      {cert.issuer} • {cert.date}
                    </div>
                  </div>
                </div>
                {cert.fileUrl && (
                  <a href={cert.fileUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                    View <ExternalLink size={12} />
                  </a>
                )}
              </div>
            ))
          )}
        </div>

        {isOwn && (
          <form
            onSubmit={handleCertUpload}
            style={{
              marginTop: 14,
              paddingTop: 14,
              borderTop: '1px solid var(--border)',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr auto auto',
              gap: 8,
              alignItems: 'center',
            }}
          >
            <input
              className="input"
              placeholder="License / Certificate title"
              value={certTitle}
              onChange={(e) => setCertTitle(e.target.value)}
            />
            <input
              className="input"
              placeholder="Issuer (e.g. Google, Coursera)"
              value={certIssuer}
              onChange={(e) => setCertIssuer(e.target.value)}
            />
            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={13} /> {certFile ? 'Selected' : 'File'}
              <input type="file" hidden onChange={(e) => setCertFile(e.target.files?.[0] || null)} />
            </label>
            <button type="submit" className="btn btn-primary btn-sm">
              Add Cert
            </button>
          </form>
        )}
      </div>

      {/* Positions / Experience */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Briefcase size={17} color="#2563eb" /> Experience & Positions
          </h3>
          {isOwn && (
            <button className="btn btn-outline btn-sm" onClick={() => onNavigate('add-position')}>
              <Plus size={14} /> Add Position
            </button>
          )}
        </div>

        {!profile.positions || profile.positions.length === 0 ? (
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-soft)' }}>No positions added yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {profile.positions.map((pos) => (
              <div key={pos.id} style={{ paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontWeight: 700, fontSize: 14.5 }}>{pos.jobTitle}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  {pos.organization} • {pos.employmentType} ({pos.locationType})
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-soft)', marginTop: 2 }}>
                  {pos.startMonth} {pos.startYear} —{' '}
                  {pos.currentlyWorking ? 'Present' : `${pos.endMonth} ${pos.endYear}`} •{' '}
                  {pos.location}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Education, Projects, Featured, Courses, Recommendations, Languages, Organizations, Influencers */}
      <div className="card">
        <h3 style={{ margin: '0 0 10px 0', fontSize: 16 }}>Skills & Programming Languages</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
          {(profile.skills || []).map((s) => (
            <span key={s} className="chip">{s}</span>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {(profile.programmingLanguages || []).map((lang) => (
            <span key={lang} className="chip chip-purple">{lang}</span>
          ))}
        </div>
      </div>

      {[
        { key: 'educations', title: 'Education', icon: GraduationCap, color: '#059669' },
        { key: 'projects', title: 'Projects', icon: FolderGit2, color: '#2563eb' },
        { key: 'featured', title: 'Featured', icon: Star, color: '#f59e0b' },
        { key: 'courses', title: 'Courses', icon: BookOpen, color: '#7c3aed' },
        { key: 'recommendations', title: 'Recommendations', icon: MessageSquareQuote, color: '#ec4899' },
        { key: 'languages', title: 'Languages', icon: Globe, color: '#0284c7' },
        { key: 'organizations', title: 'Organizations', icon: Building2, color: '#475569' },
        { key: 'influencers', title: 'Influencers Followed', icon: Users, color: '#6366f1' },
      ].map(({ key, title, icon: Icon, color }) => {
        const items = profile[key] || [];
        if (items.length === 0 && !isOwn) return null;
        return (
          <div key={key} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 15.5, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon size={16} color={color} /> {title}
              </h3>
              {isOwn && (
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setActiveSection(key);
                    setFormData({});
                    setEnhanceOpen(true);
                  }}
                >
                  <Plus size={13} /> Add
                </button>
              )}
            </div>

            {items.length === 0 ? (
              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-soft)' }}>
                Use Enhance Profile or + Add to add {title.toLowerCase()}.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {items.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 12px',
                      borderRadius: 10,
                      background: 'var(--surface-alt)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                        {item.title || item.school || item.name || item.authorName}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>
                        {item.degree || item.provider || item.proficiency || item.role || item.headline || item.relation || item.type || ''}
                        {item.years ? ` • ${item.years}` : ''}
                        {item.description || item.text ? ` — ${item.description || item.text}` : ''}
                      </div>
                      {(item.link || item.url) && (
                        <a href={item.link || item.url} target="_blank" rel="noreferrer" style={{ fontSize: 12 }}>
                          Open link <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                    {isOwn && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleDeleteSectionItem(key, item.id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      {/* Enhance Profile Modal */}
      {enhanceOpen && (
        <div className="modal-backdrop">
          <div className="modal-box" style={{ maxWidth: 640 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Sparkles size={18} color="#2563eb" /> Enhance Your Profile
              </h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setEnhanceOpen(false)}>
                <X size={15} />
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
              {ENHANCE_SECTIONS.map(({ id, label, icon: SecIcon }) => (
                <button
                  key={id}
                  type="button"
                  className={`btn btn-sm ${activeSection === id ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => {
                    setActiveSection(id);
                    setFormData({});
                  }}
                >
                  <SecIcon size={13} /> {label}
                </button>
              ))}
            </div>

            <form onSubmit={handleAddSectionItem}>
              {activeSection === 'position' && (
                <div>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    Add a job, internship, freelance, or apprenticeship role with dates and skills.
                  </p>
                  <button type="submit" className="btn btn-primary">
                    Open Add Position Form <ArrowRight size={14} />
                  </button>
                </div>
              )}

              {activeSection === 'educations' && (
                <>
                  <div className="form-group">
                    <label className="form-label">School / University *</label>
                    <input className="input" required value={formData.school || ''} onChange={(e) => setFormData({ ...formData, school: e.target.value })} placeholder="e.g. Delhi Technological University" />
                  </div>
                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Degree *</label>
                      <input className="input" required value={formData.degree || ''} onChange={(e) => setFormData({ ...formData, degree: e.target.value })} placeholder="e.g. B.E. / B.Tech CSE" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Years</label>
                      <input className="input" value={formData.years || ''} onChange={(e) => setFormData({ ...formData, years: e.target.value })} placeholder="e.g. 2023 - 2027" />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary">Save Education</button>
                </>
              )}

              {activeSection === 'projects' && (
                <>
                  <div className="form-group">
                    <label className="form-label">Project Title *</label>
                    <input className="input" required value={formData.title || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="e.g. Chat With Everyone" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea className="textarea" rows={2} value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="What you built & technologies used" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Project / GitHub Link</label>
                    <input className="input" value={formData.link || ''} onChange={(e) => setFormData({ ...formData, link: e.target.value })} placeholder="https://github.com/..." />
                  </div>
                  <button type="submit" className="btn btn-primary">Save Project</button>
                </>
              )}

              {activeSection === 'skills' && (
                <div className="form-group">
                  <label className="form-label">Search or Type Skill to Add</label>
                  <input className="input" value={skillSearch} onChange={(e) => setSkillSearch(e.target.value)} placeholder="Type skill e.g. React, Python, SQL..." />
                  {skillSuggestions.length > 0 && (
                    <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {skillSuggestions.map((s) => (
                        <button key={s} type="button" className="btn btn-outline btn-sm" onClick={() => handleAddSkillDirect(s)}>
                          <Plus size={12} /> {s}
                        </button>
                      ))}
                    </div>
                  )}
                  {skillSearch.trim() && (
                    <button type="button" className="btn btn-primary btn-sm" style={{ marginTop: 10 }} onClick={() => handleAddSkillDirect(skillSearch.trim())}>
                      Add "{skillSearch.trim()}"
                    </button>
                  )}
                </div>
              )}

              {activeSection === 'featured' && (
                <>
                  <div className="form-group">
                    <label className="form-label">Featured Title *</label>
                    <input className="input" required value={formData.title || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="e.g. Portfolio Website or Award Demo" />
                  </div>
                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Type</label>
                      <input className="input" value={formData.type || ''} onChange={(e) => setFormData({ ...formData, type: e.target.value })} placeholder="Link / Media / Article" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">URL</label>
                      <input className="input" value={formData.url || ''} onChange={(e) => setFormData({ ...formData, url: e.target.value })} placeholder="https://..." />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary">Save Featured</button>
                </>
              )}

              {activeSection === 'certificates' && (
                <>
                  <div className="form-group">
                    <label className="form-label">License / Certificate Name *</label>
                    <input className="input" required value={certTitle} onChange={(e) => setCertTitle(e.target.value)} placeholder="e.g. AWS Cloud Practitioner" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Issuing Organization *</label>
                    <input className="input" required value={certIssuer} onChange={(e) => setCertIssuer(e.target.value)} placeholder="e.g. Amazon Web Services" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Certificate File (optional)</label>
                    <input type="file" onChange={(e) => setCertFile(e.target.files?.[0] || null)} />
                  </div>
                  <button type="submit" className="btn btn-primary">Save License / Certificate</button>
                </>
              )}

              {activeSection === 'courses' && (
                <>
                  <div className="form-group">
                    <label className="form-label">Course Name *</label>
                    <input className="input" required value={formData.title || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="e.g. Data Structures & Algorithms" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Platform / University</label>
                    <input className="input" value={formData.provider || ''} onChange={(e) => setFormData({ ...formData, provider: e.target.value })} placeholder="e.g. NPTEL / Coursera" />
                  </div>
                  <button type="submit" className="btn btn-primary">Save Course</button>
                </>
              )}

              {activeSection === 'recommendations' && (
                <>
                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Recommended By *</label>
                      <input className="input" required value={formData.authorName || ''} onChange={(e) => setFormData({ ...formData, authorName: e.target.value })} placeholder="e.g. Priya Nair" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Relationship</label>
                      <input className="input" value={formData.relation || ''} onChange={(e) => setFormData({ ...formData, relation: e.target.value })} placeholder="e.g. Mentor at Qubrik" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Recommendation Message *</label>
                    <textarea className="textarea" required rows={2} value={formData.text || ''} onChange={(e) => setFormData({ ...formData, text: e.target.value })} placeholder="Great team player and fast learner..." />
                  </div>
                  <button type="submit" className="btn btn-primary">Save Recommendation</button>
                </>
              )}

              {activeSection === 'languages' && (
                <>
                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Language *</label>
                      <input className="input" required value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. English, Hindi, Tamil" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Proficiency</label>
                      <select className="select" value={formData.proficiency || 'Professional working'} onChange={(e) => setFormData({ ...formData, proficiency: e.target.value })}>
                        <option>Native or bilingual</option>
                        <option>Full professional</option>
                        <option>Professional working</option>
                        <option>Elementary</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary">Save Language</button>
                </>
              )}

              {activeSection === 'organizations' && (
                <>
                  <div className="form-group">
                    <label className="form-label">Organization Name *</label>
                    <input className="input" required value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. IEEE Student Branch / Qubrik" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Position / Role</label>
                    <input className="input" value={formData.role || ''} onChange={(e) => setFormData({ ...formData, role: e.target.value })} placeholder="e.g. Core Member" />
                  </div>
                  <button type="submit" className="btn btn-primary">Save Organization</button>
                </>
              )}

              {activeSection === 'influencers' && (
                <>
                  <div className="form-group">
                    <label className="form-label">Influencer / Tech Leader Name *</label>
                    <input className="input" required value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Sundar Pichai" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Role / Topic</label>
                    <input className="input" value={formData.headline || ''} onChange={(e) => setFormData({ ...formData, headline: e.target.value })} placeholder="e.g. CEO at Google" />
                  </div>
                  <button type="submit" className="btn btn-primary">Save Influencer</button>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
