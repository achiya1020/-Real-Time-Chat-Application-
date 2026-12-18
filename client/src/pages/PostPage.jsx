import React, { useState } from 'react';
import { Image, Upload, Send, Paperclip, Smile, X } from 'lucide-react';
import { apiRequest } from '../utils/api';
import EmojiPicker from '../components/EmojiPicker';
import { PostCard } from './HomeFeedPage';

export default function PostPage({
  currentUser,
  posts,
  onPostCreated,
  onPostUpdated,
  onViewProfile,
}) {
  const [content, setContent] = useState('');
  const [tag, setTag] = useState('Project Showcase');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [viewMode, setViewMode] = useState('all'); // 'all' | 'mine'
  const [submitting, setSubmitting] = useState(false);

  function handleSelectFile(selected) {
    setFile(selected || null);
    if (selected && selected.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(selected));
    } else {
      setPreviewUrl('');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!content.trim() && !file) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('authorId', currentUser.id);
      fd.append('content', content);
      fd.append('tag', tag);
      if (file) fd.append('attachment', file);
      const data = await apiRequest('/api/posts', { method: 'POST', body: fd });
      onPostCreated(data.post);
      setContent('');
      setFile(null);
      setPreviewUrl('');
      setShowEmoji(false);
    } finally {
      setSubmitting(false);
    }
  }

  const myPosts = posts.filter((p) => p.authorId === currentUser.id);
  const shownPosts = viewMode === 'mine' ? myPosts : posts;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card">
        <h2 style={{ margin: '0 0 6px 0', fontSize: 19 }}>Create a Post for Everyone</h2>
        <p style={{ margin: '0 0 14px 0', fontSize: 13, color: 'var(--text-soft)' }}>
          Upload pictures, project files, certificates, or updates — everyone using Chat With
          Everyone can view, like, comment, and share them.
        </p>

        <form onSubmit={handleSubmit} style={{ position: 'relative' }}>
          <div className="form-group">
            <label className="form-label">Category / Tag</label>
            <select className="select" value={tag} onChange={(e) => setTag(e.target.value)}>
              <option>Project Showcase</option>
              <option>Internship Alert</option>
              <option>Career Update</option>
              <option>Certificate Earned</option>
              <option>Tech News</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">What do you want to share?</label>
            <textarea
              className="textarea"
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write about your internship, project, skills, or achievement..."
            />
          </div>

          {previewUrl && (
            <div style={{ position: 'relative', marginBottom: 12 }}>
              <img
                src={previewUrl}
                alt="Preview"
                style={{ maxHeight: 260, borderRadius: 12, border: '1px solid var(--border)' }}
              />
              <button
                type="button"
                className="btn btn-danger btn-sm"
                style={{ position: 'absolute', top: 8, left: 8 }}
                onClick={() => handleSelectFile(null)}
              >
                <X size={13} /> Remove Photo
              </button>
            </div>
          )}

          {showEmoji && (
            <EmojiPicker
              style={{ bottom: 48, left: 0 }}
              onSelect={(em) => setContent((prev) => prev + em)}
            />
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Image size={14} /> Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => handleSelectFile(e.target.files?.[0])}
                />
              </label>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> Upload File / PDF
                <input
                  type="file"
                  hidden
                  onChange={(e) => handleSelectFile(e.target.files?.[0])}
                />
              </label>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowEmoji((s) => !s)}
              >
                <Smile size={14} /> Emoji
              </button>
              {file && !previewUrl && (
                <span className="chip chip-green">
                  <Paperclip size={12} /> {file.name}
                </span>
              )}
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Send size={15} /> {submitting ? 'Publishing...' : 'Post to Everyone'}
            </button>
          </div>
        </form>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <h3 style={{ margin: 0, fontSize: 16 }}>
          {viewMode === 'all' ? `All Public Posts (${posts.length})` : `Your Posts (${myPosts.length})`}
        </h3>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            className={`btn btn-sm ${viewMode === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('all')}
          >
            Everyone ({posts.length})
          </button>
          <button
            className={`btn btn-sm ${viewMode === 'mine' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('mine')}
          >
            My Posts ({myPosts.length})
          </button>
        </div>
      </div>

      {shownPosts.length === 0 ? (
        <div className="card" style={{ color: 'var(--text-soft)', fontSize: 13 }}>
          No posts found yet. Create the first post above!
        </div>
      ) : (
        shownPosts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            currentUser={currentUser}
            onViewProfile={onViewProfile}
            onPostUpdated={onPostUpdated}
            onPostCreated={onPostCreated}
          />
        ))
      )}
    </div>
  );
}
