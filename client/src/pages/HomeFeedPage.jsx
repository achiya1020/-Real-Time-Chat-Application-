import React, { useRef, useState } from 'react';
import {
  ThumbsUp,
  MessageSquare,
  Share2,
  Send,
  FileText,
  ExternalLink,
  Smile,
  Check,
  Repeat2,
  X,
} from 'lucide-react';
import Avatar from '../components/Avatar';
import EmojiPicker from '../components/EmojiPicker';
import { apiRequest } from '../utils/api';

function AttachmentPreview({ attachment }) {
  if (!attachment) return null;
  const isImage = attachment.mimeType?.startsWith('image/');
  return (
    <div style={{ marginTop: 10, marginBottom: 10 }}>
      {isImage ? (
        <img
          src={attachment.url}
          alt={attachment.name}
          style={{
            width: '100%',
            maxHeight: 380,
            objectFit: 'cover',
            borderRadius: 12,
            border: '1px solid var(--border)',
          }}
        />
      ) : (
        <a
          href={attachment.url}
          target="_blank"
          rel="noreferrer"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 14px',
            borderRadius: 10,
            background: 'var(--surface-alt)',
            border: '1px solid var(--border)',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600 }}>
            <FileText size={16} color="#2563eb" /> {attachment.name}
          </span>
          <ExternalLink size={14} />
        </a>
      )}
    </div>
  );
}

export function PostCard({
  post,
  currentUser,
  onViewProfile,
  onPostUpdated,
  onPostCreated,
}) {
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [showCommentEmoji, setShowCommentEmoji] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareNote, setShareNote] = useState('');
  const [sharing, setSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const commentInputRef = useRef(null);

  const isLiked = (post.likes || []).includes(currentUser.id);

  async function handleLike() {
    const data = await apiRequest(`/api/posts/${post.id}/like`, {
      method: 'POST',
      body: JSON.stringify({ userId: currentUser.id }),
    });
    onPostUpdated(data.post);
  }

  async function handleComment(e) {
    e.preventDefault();
    if (!commentText.trim()) return;
    const data = await apiRequest(`/api/posts/${post.id}/comment`, {
      method: 'POST',
      body: JSON.stringify({ userId: currentUser.id, text: commentText }),
    });
    setCommentText('');
    setShowCommentEmoji(false);
    setShowComments(true);
    onPostUpdated(data.post);
  }

  async function handleRepostToEveryone(e) {
    e.preventDefault();
    setSharing(true);
    try {
      const data = await apiRequest(`/api/posts/${post.id}/share`, {
        method: 'POST',
        body: JSON.stringify({ userId: currentUser.id, commentary: shareNote }),
      });
      if (data.originalPost) onPostUpdated(data.originalPost);
      if (data.post && onPostCreated) onPostCreated(data.post);
      setShareNote('');
      setShowShareModal(false);
    } finally {
      setSharing(false);
    }
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
          onClick={() => post.author && onViewProfile(post.author.id)}
        >
          <Avatar user={post.author} size={44} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 14.5 }}>
              {post.author?.name || 'Community Member'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>
              {post.author?.headline || post.author?.roleType} •{' '}
              {new Date(post.createdAt).toLocaleString()}
            </div>
          </div>
        </div>
        {post.tag && <span className="chip">{post.tag}</span>}
      </div>

      {post.content && (
        <p style={{ margin: '12px 0', fontSize: 14, whiteSpace: 'pre-wrap' }}>{post.content}</p>
      )}

      <AttachmentPreview attachment={post.attachment} />

      {/* Quoted Original Post when shared */}
      {post.sharedFrom && (
        <div
          style={{
            marginTop: 10,
            padding: 12,
            borderRadius: 12,
            border: '1px solid var(--border)',
            background: 'var(--surface-alt)',
          }}
        >
          <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
            <Repeat2 size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} color="#2563eb" />
            Originally posted by {post.sharedFrom.authorName}
          </div>
          {post.sharedFrom.content && (
            <div style={{ fontSize: 13.5, color: 'var(--text-muted)', whiteSpace: 'pre-wrap' }}>
              {post.sharedFrom.content}
            </div>
          )}
          <AttachmentPreview attachment={post.sharedFrom.attachment} />
        </div>
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 12,
          color: 'var(--text-soft)',
          padding: '8px 0',
          borderTop: '1px solid var(--border)',
          borderBottom: '1px solid var(--border)',
          marginTop: 8,
        }}
      >
        <span>{(post.likes || []).length} likes</span>
        <span>
          {(post.comments || []).length} comments • {post.sharesCount || 0} shares
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 8 }}>
        <button
          className={`btn btn-sm ${isLiked ? 'btn-outline' : 'btn-secondary'}`}
          onClick={handleLike}
        >
          <ThumbsUp size={14} /> {isLiked ? 'Liked' : 'Like'}
        </button>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setShowComments(true);
            setTimeout(() => commentInputRef.current?.focus(), 50);
          }}
        >
          <MessageSquare size={14} /> Comment
        </button>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => setShowShareModal(true)}
        >
          <Share2 size={14} /> Share
        </button>
      </div>

      {(showComments || (post.comments || []).length > 0) && (
        <div style={{ marginTop: 12 }}>
          {(post.comments || []).map((c) => (
            <div
              key={c.id}
              style={{
                background: 'var(--surface-alt)',
                padding: '8px 12px',
                borderRadius: 10,
                marginBottom: 6,
                fontSize: 12.5,
              }}
            >
              <strong
                style={{ cursor: 'pointer' }}
                onClick={() => c.userId && onViewProfile(c.userId)}
              >
                {c.userName || c.author?.name}:
              </strong>{' '}
              {c.text}
            </div>
          ))}

          <form
            onSubmit={handleComment}
            style={{ display: 'flex', gap: 6, marginTop: 8, position: 'relative' }}
          >
            {showCommentEmoji && (
              <EmojiPicker
                style={{ bottom: 44, left: 0 }}
                onSelect={(em) => setCommentText((prev) => prev + em)}
              />
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowCommentEmoji((s) => !s)}
              title="Add Emoji"
            >
              <Smile size={14} />
            </button>
            <input
              ref={commentInputRef}
              className="input"
              style={{ padding: '7px 12px', fontSize: 12.5 }}
              placeholder="Write a public comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              <Send size={13} />
            </button>
          </form>
        </div>
      )}

      {/* Share Post Modal */}
      {showShareModal && (
        <div className="modal-backdrop">
          <div className="modal-box" style={{ maxWidth: 460 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 17 }}>Share Post With Everyone</h3>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowShareModal(false)}
              >
                <X size={14} />
              </button>
            </div>
            <p style={{ margin: '0 0 12px 0', fontSize: 12.5, color: 'var(--text-soft)' }}>
              Repost this to the public feed so everyone using Chat With Everyone can see it.
            </p>

            <form onSubmit={handleRepostToEveryone}>
              <textarea
                className="textarea"
                rows={3}
                placeholder="Add your thoughts (optional)..."
                value={shareNote}
                onChange={(e) => setShareNote(e.target.value)}
                style={{ marginBottom: 12 }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      `${post.author?.name || 'Post'}: ${post.content || window.location.href}`
                    );
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                >
                  {copied ? <Check size={14} color="#10b981" /> : <Share2 size={14} />}
                  {copied ? 'Copied!' : 'Copy Post Text'}
                </button>

                <button type="submit" className="btn btn-primary btn-sm" disabled={sharing}>
                  <Repeat2 size={14} /> {sharing ? 'Sharing...' : 'Share to Public Feed'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function HomeFeedPage({
  currentUser,
  posts,
  onPostCreated,
  onPostUpdated,
  onViewProfile,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          currentUser={currentUser}
          onViewProfile={onViewProfile}
          onPostUpdated={onPostUpdated}
          onPostCreated={onPostCreated}
        />
      ))}
    </div>
  );
}
