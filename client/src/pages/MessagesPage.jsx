import React, { useEffect, useRef, useState } from 'react';
import {
  Lock,
  Smile,
  Paperclip,
  Send,
  Phone,
  Video,
  Archive,
  Ban,
  EyeOff,
  Palette,
  ShieldCheck,
  KeyRound,
  FileText,
  ExternalLink,
  Unlock,
} from 'lucide-react';
import Avatar from '../components/Avatar';
import EmojiPicker from '../components/EmojiPicker';
import { apiRequest } from '../utils/api';
import { CHAT_THEMES } from '../data/skills';
import {
  encryptMessage,
  decryptMessage,
  getConversationFingerprint,
} from '../utils/crypto';

export default function MessagesPage({
  currentUser,
  initialPeerId = null,
  onlineUserIds,
  socket,
  onStartCall,
  onViewProfile,
  onUserUpdated,
}) {
  const [conversations, setConversations] = useState([]);
  const [hasLockPassword, setHasLockPassword] = useState(Boolean(currentUser.hasChatLockPassword));
  const [filterTab, setFilterTab] = useState('chats'); // 'chats' | 'archived' | 'blocked' | 'hidden'
  const [selectedPeerId, setSelectedPeerId] = useState(initialPeerId);
  const [messages, setMessages] = useState([]);
  const [decryptedMap, setDecryptedMap] = useState({});
  const [fingerprint, setFingerprint] = useState('');
  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [peerTyping, setPeerTyping] = useState(false);

  // Hidden / locked chat password state
  const [hiddenUnlocked, setHiddenUnlocked] = useState(false);
  const [showLockModal, setShowLockModal] = useState(false);
  const [lockInput, setLockInput] = useState('');
  const [lockError, setLockError] = useState('');
  const [pendingHidePeerId, setPendingHidePeerId] = useState(null);

  const scrollRef = useRef(null);

  async function loadConversations() {
    const data = await apiRequest(`/api/messages/conversations/${currentUser.id}`);
    setConversations(data.conversations || []);
    setHasLockPassword(Boolean(data.hasChatLockPassword));
    if (!selectedPeerId && data.conversations?.length > 0) {
      const firstVisible = data.conversations.find(
        (c) => !c.settings.archived && !c.settings.blocked && !c.settings.hidden
      );
      if (firstVisible) {
        setSelectedPeerId(firstVisible.peer.id);
      }
    }
  }

  async function loadThread(peerId) {
    if (!peerId) return;
    const data = await apiRequest(`/api/messages/${currentUser.id}/${peerId}`);
    setMessages(data.messages || []);
    const fp = await getConversationFingerprint(currentUser.id, peerId);
    setFingerprint(fp);
  }

  useEffect(() => {
    loadConversations();
  }, [currentUser.id, currentUser.connections]);

  useEffect(() => {
    if (initialPeerId) {
      setSelectedPeerId(initialPeerId);
    }
  }, [initialPeerId]);

  useEffect(() => {
    if (selectedPeerId) {
      loadThread(selectedPeerId);
    }
  }, [selectedPeerId]);

  useEffect(() => {
    let active = true;
    async function decryptAll() {
      if (!selectedPeerId) return;
      const entries = await Promise.all(
        messages.map(async (m) => [
          m.id,
          await decryptMessage(m, currentUser.id, selectedPeerId),
        ])
      );
      if (active) {
        setDecryptedMap(Object.fromEntries(entries));
      }
    }
    decryptAll();
    return () => {
      active = false;
    };
  }, [messages, selectedPeerId, currentUser.id]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [decryptedMap, messages.length]);

  useEffect(() => {
    if (!socket) return undefined;
    const handleNewMsg = (msg) => {
      const involvesPeer =
        (msg.senderId === currentUser.id && msg.receiverId === selectedPeerId) ||
        (msg.senderId === selectedPeerId && msg.receiverId === currentUser.id);
      if (involvesPeer) {
        setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
      }
      loadConversations();
    };
    const handleTyping = ({ senderId, isTyping }) => {
      if (senderId === selectedPeerId) {
        setPeerTyping(isTyping);
      }
    };
    socket.on('message:new', handleNewMsg);
    socket.on('chat:typing', handleTyping);
    return () => {
      socket.off('message:new', handleNewMsg);
      socket.off('chat:typing', handleTyping);
    };
  }, [socket, currentUser.id, selectedPeerId]);

  const activeConv = conversations.find((c) => c.peer.id === selectedPeerId) || null;
  const activeSettings = activeConv?.settings || {
    theme: 'ocean',
    archived: false,
    blocked: false,
    hidden: false,
  };
  const themeObj = CHAT_THEMES[activeSettings.theme] || CHAT_THEMES.ocean;

  const filteredConversations = conversations.filter((c) => {
    if (filterTab === 'archived') return c.settings.archived && !c.settings.blocked && !c.settings.hidden;
    if (filterTab === 'blocked') return c.settings.blocked;
    if (filterTab === 'hidden') return c.settings.hidden && !c.settings.blocked;
    return !c.settings.archived && !c.settings.blocked && !c.settings.hidden;
  });

  function handleSelectFilterTab(tab) {
    if (tab === 'hidden' && !hiddenUnlocked) {
      setPendingHidePeerId(null);
      setLockError('');
      setLockInput('');
      setShowLockModal(true);
      return;
    }
    setFilterTab(tab);
  }

  async function handleVerifyOrSetLock(e) {
    e.preventDefault();
    setLockError('');
    if (!lockInput.trim()) {
      setLockError('Please enter a lock password.');
      return;
    }

    if (pendingHidePeerId) {
      // Setting lock password while hiding a chat
      await apiRequest('/api/messages/chat-settings', {
        method: 'PUT',
        body: JSON.stringify({
          userId: currentUser.id,
          peerId: pendingHidePeerId,
          hidden: true,
          lockPassword: lockInput.trim(),
        }),
      });
      setHasLockPassword(true);
      onUserUpdated({ ...currentUser, hasChatLockPassword: true });
      setPendingHidePeerId(null);
      setShowLockModal(false);
      setLockInput('');
      await loadConversations();
      setSelectedPeerId(null);
      return;
    }

    const res = await apiRequest('/api/messages/verify-lock', {
      method: 'POST',
      body: JSON.stringify({ userId: currentUser.id, password: lockInput.trim() }),
    });

    if (res.needsSetup) {
      await apiRequest(`/api/users/${currentUser.id}/preferences`, {
        method: 'PUT',
        body: JSON.stringify({ chatLockPassword: lockInput.trim() }),
      });
      setHasLockPassword(true);
      onUserUpdated({ ...currentUser, hasChatLockPassword: true });
      setHiddenUnlocked(true);
      setFilterTab('hidden');
      setShowLockModal(false);
      return;
    }

    if (!res.valid) {
      setLockError('Incorrect password! Access denied.');
      return;
    }

    setHiddenUnlocked(true);
    setFilterTab('hidden');
    setShowLockModal(false);
    setLockInput('');
  }

  async function updateChatSetting(peerId, patch) {
    if (patch.hidden === true && !hasLockPassword) {
      setPendingHidePeerId(peerId);
      setLockInput('');
      setLockError('');
      setShowLockModal(true);
      return;
    }
    await apiRequest('/api/messages/chat-settings', {
      method: 'PUT',
      body: JSON.stringify({ userId: currentUser.id, peerId, ...patch }),
    });
    await loadConversations();
    if (patch.archived || patch.blocked || patch.hidden) {
      if (filterTab === 'chats') {
        setSelectedPeerId(null);
      }
    }
  }

  async function handleSendText(e) {
    e.preventDefault();
    if (!text.trim() || !selectedPeerId) return;
    const plain = text.trim();
    setText('');
    setShowEmoji(false);

    socket?.emit('chat:typing', {
      senderId: currentUser.id,
      receiverId: selectedPeerId,
      isTyping: false,
    });

    const payload =
      currentUser.e2eeEnabled !== false
        ? await encryptMessage(plain, currentUser.id, selectedPeerId)
        : { ciphertext: '', iv: '', plainPreview: plain, encrypted: false };

    await apiRequest('/api/messages/send', {
      method: 'POST',
      body: JSON.stringify({
        senderId: currentUser.id,
        receiverId: selectedPeerId,
        ...payload,
      }),
    });
  }

  async function handleUploadChatFile(e) {
    const file = e.target.files?.[0];
    if (!file || !selectedPeerId) return;
    const fd = new FormData();
    fd.append('file', file);
    const up = await apiRequest('/api/messages/upload', { method: 'POST', body: fd });

    const payload = await encryptMessage(
      `Shared a file: ${up.attachment.name}`,
      currentUser.id,
      selectedPeerId
    );
    await apiRequest('/api/messages/send', {
      method: 'POST',
      body: JSON.stringify({
        senderId: currentUser.id,
        receiverId: selectedPeerId,
        ...payload,
        attachment: up.attachment,
      }),
    });
  }

  return (
    <div className="messages-layout">
      {/* Left Sidebar: Connections & Privacy Tabs */}
      <div className="chat-sidebar">
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: 16 }}>Messages</h3>
            <span className="chip chip-green" style={{ fontSize: 10.5 }}>
              <Lock size={11} /> E2E Encrypted
            </span>
          </div>
        </div>

        <div className="chat-filter-tabs">
          <button
            className={`chat-filter-tab ${filterTab === 'chats' ? 'active' : ''}`}
            onClick={() => handleSelectFilterTab('chats')}
          >
            Chats
          </button>
          <button
            className={`chat-filter-tab ${filterTab === 'archived' ? 'active' : ''}`}
            onClick={() => handleSelectFilterTab('archived')}
          >
            <Archive size={12} /> Archive
          </button>
          <button
            className={`chat-filter-tab ${filterTab === 'blocked' ? 'active' : ''}`}
            onClick={() => handleSelectFilterTab('blocked')}
          >
            <Ban size={12} /> Block
          </button>
          <button
            className={`chat-filter-tab ${filterTab === 'hidden' ? 'active' : ''}`}
            onClick={() => handleSelectFilterTab('hidden')}
          >
            {hiddenUnlocked ? <Unlock size={12} /> : <KeyRound size={12} />} Hide
          </button>
        </div>

        {filterTab === 'hidden' && hiddenUnlocked && (
          <div
            style={{
              padding: '6px 12px',
              background: '#fef3c7',
              fontSize: 11.5,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span>Hidden vault unlocked</span>
            <button
              className="btn btn-secondary btn-sm"
              style={{ padding: '2px 8px', fontSize: 11 }}
              onClick={() => {
                setHiddenUnlocked(false);
                setFilterTab('chats');
                setSelectedPeerId(null);
              }}
            >
              Lock Vault
            </button>
          </div>
        )}

        <div className="chat-thread-list">
          {filteredConversations.length === 0 ? (
            <div style={{ padding: 18, fontSize: 13, color: 'var(--text-soft)', textAlign: 'center' }}>
              {filterTab === 'chats'
                ? 'No active chats here. Connect with people in Network to start chatting!'
                : `No ${filterTab} chats.`}
            </div>
          ) : (
            filteredConversations.map(({ peer, lastMessage, settings }) => {
              const isOnline = onlineUserIds.includes(peer.id);
              return (
                <div
                  key={peer.id}
                  className={`chat-thread-item ${selectedPeerId === peer.id ? 'active' : ''}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedPeerId(peer.id)}
                >
                  <Avatar user={peer} size={42} online={isOnline} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                      <strong style={{ fontSize: 13.5 }}>{peer.name}</strong>
                      <span style={{ fontSize: 10.5, color: 'var(--text-soft)' }}>
                        {isOnline ? 'Online' : peer.roleType}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: 'var(--text-soft)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {lastMessage
                        ? lastMessage.encrypted
                          ? '🔒 Encrypted message'
                          : lastMessage.plainPreview
                        : 'Connected — say hello!'}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '4px 7px', fontSize: 11 }}
                    title={settings.hidden ? 'Unhide this chat' : 'Hide only this person chat'}
                    onClick={(e) => {
                      e.stopPropagation();
                      updateChatSetting(peer.id, { hidden: !settings.hidden });
                    }}
                  >
                    <EyeOff size={12} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Chat Window (Instagram-themed + Encrypted + Calls + File Upload + Emoji) */}
      <div className="chat-window" style={{ background: themeObj.gradient }}>
        {!activeConv ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 32,
              textAlign: 'center',
            }}
          >
            <ShieldCheck size={48} color="#38bdf8" style={{ marginBottom: 12 }} />
            <h3 style={{ margin: '0 0 6px 0' }}>Select a Connected Person to Chat</h3>
            <p style={{ margin: 0, maxWidth: 420, fontSize: 13.5, color: '#cbd5e1' }}>
              All 1-to-1 chats are protected with AES-GCM encryption, custom Instagram-style themes,
              voice & video calls, emoji reactions, file sharing, and password-locked hidden chats.
            </p>
          </div>
        ) : (
          <>
            {/* Top Bar */}
            <div className="chat-header">
              <div
                style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
                onClick={() => onViewProfile(activeConv.peer.id)}
              >
                <Avatar
                  user={activeConv.peer}
                  size={40}
                  online={onlineUserIds.includes(activeConv.peer.id)}
                />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14.5 }}>{activeConv.peer.name}</div>
                  <div style={{ fontSize: 11, color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Lock size={11} color="#34d399" />
                    <span>E2EE Key: {fingerprint || 'AES-GCM'}</span>
                    {peerTyping && <span style={{ color: '#38bdf8' }}>• typing...</span>}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <button
                  className="btn btn-sm"
                  style={{ background: 'rgba(255,255,255,0.14)', color: '#fff' }}
                  title="Audio Call"
                  onClick={() => onStartCall(activeConv.peer, 'audio')}
                >
                  <Phone size={14} />
                </button>
                <button
                  className="btn btn-sm"
                  style={{ background: 'rgba(255,255,255,0.14)', color: '#fff' }}
                  title="Video Call"
                  onClick={() => onStartCall(activeConv.peer, 'video')}
                >
                  <Video size={14} />
                </button>

                <button
                  className="btn btn-sm"
                  style={{
                    background: showThemePicker ? '#ffffff' : 'rgba(255,255,255,0.14)',
                    color: showThemePicker ? '#0f172a' : '#fff',
                  }}
                  title="Instagram Chat Theme"
                  onClick={() => setShowThemePicker((s) => !s)}
                >
                  <Palette size={14} /> Theme
                </button>

                <button
                  className="btn btn-sm"
                  style={{ background: 'rgba(255,255,255,0.14)', color: '#fff' }}
                  onClick={() =>
                    updateChatSetting(activeConv.peer.id, {
                      archived: !activeSettings.archived,
                    })
                  }
                >
                  <Archive size={13} /> {activeSettings.archived ? 'Unarchive' : 'Archive'}
                </button>

                <button
                  className="btn btn-sm"
                  style={{ background: 'rgba(255,255,255,0.14)', color: '#fff' }}
                  onClick={() =>
                    updateChatSetting(activeConv.peer.id, {
                      hidden: !activeSettings.hidden,
                    })
                  }
                >
                  <EyeOff size={13} /> {activeSettings.hidden ? 'Unhide' : 'Hide'}
                </button>

                <button
                  className="btn btn-sm"
                  style={{
                    background: activeSettings.blocked ? '#ef4444' : 'rgba(255,255,255,0.14)',
                    color: '#fff',
                  }}
                  onClick={() =>
                    updateChatSetting(activeConv.peer.id, {
                      blocked: !activeSettings.blocked,
                    })
                  }
                >
                  <Ban size={13} /> {activeSettings.blocked ? 'Unblock' : 'Block'}
                </button>
              </div>
            </div>

            {/* Crisp Non-Blurred Panel Below Top Chat Header for Theme & Quick Hide */}
            {showThemePicker && (
              <div className="chat-subpanel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <strong style={{ fontSize: 13 }}>Select Instagram Chat Theme</strong>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '3px 8px', fontSize: 11 }}
                    onClick={() => setShowThemePicker(false)}
                  >
                    Close
                  </button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {Object.values(CHAT_THEMES).map((t) => {
                    const isSelected = activeSettings.theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          updateChatSetting(activeConv.peer.id, { theme: t.id });
                          setShowThemePicker(false);
                        }}
                        style={{
                          border: isSelected ? `2px solid ${t.swatch}` : '1px solid #cbd5e1',
                          background: isSelected ? '#eff6ff' : '#f8fafc',
                          color: '#0f172a',
                          padding: '6px 11px',
                          borderRadius: 999,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 7,
                          fontSize: 12.5,
                          fontWeight: 600,
                        }}
                      >
                        <span
                          style={{
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            background: t.swatch,
                            display: 'inline-block',
                          }}
                        />
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Messages Thread */}
            <div className="chat-messages-scroll">
              <div
                style={{
                  alignSelf: 'center',
                  fontSize: 11.5,
                  background: 'rgba(0,0,0,0.32)',
                  padding: '5px 12px',
                  borderRadius: 999,
                  color: '#e2e8f0',
                  marginBottom: 8,
                }}
              >
                🔒 Messages are end-to-end encrypted between you and {activeConv.peer.name}
              </div>

              {messages.map((m) => {
                const isSelf = m.senderId === currentUser.id;
                const bodyText = decryptedMap[m.id] || '...';
                const isImg = m.attachment?.mimeType?.startsWith('image/');
                return (
                  <div
                    key={m.id}
                    className={`chat-bubble ${isSelf ? 'self' : 'peer'}`}
                    style={{
                      background: isSelf ? themeObj.bubbleSelf : themeObj.bubblePeer,
                    }}
                  >
                    <div>{bodyText}</div>
                    {m.attachment && (
                      <div style={{ marginTop: 6 }}>
                        {isImg ? (
                          <img
                            src={m.attachment.url}
                            alt={m.attachment.name}
                            style={{ maxWidth: 220, borderRadius: 10 }}
                          />
                        ) : (
                          <a
                            href={m.attachment.url}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              color: '#fff',
                              textDecoration: 'underline',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                              fontSize: 12.5,
                            }}
                          >
                            <FileText size={13} /> {m.attachment.name} <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    )}
                    <div
                      style={{
                        fontSize: 10,
                        opacity: 0.78,
                        marginTop: 4,
                        textAlign: 'right',
                      }}
                    >
                      {new Date(m.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      {m.encrypted ? '• 🔒' : ''}
                    </div>
                  </div>
                );
              })}
              <div ref={scrollRef} />
            </div>

            {/* Composer */}
            {activeSettings.blocked || activeConv.peerBlockedMe ? (
              <div
                style={{
                  padding: 14,
                  textAlign: 'center',
                  background: 'rgba(0,0,0,0.5)',
                  fontSize: 13,
                }}
              >
                {activeSettings.blocked
                  ? 'You blocked this profile. Click Unblock above to resume chatting.'
                  : 'This user is currently unavailable for messaging.'}
              </div>
            ) : (
              <form className="chat-composer" onSubmit={handleSendText}>
                {showEmoji && (
                  <EmojiPicker
                    onSelect={(em) => setText((prev) => prev + em)}
                  />
                )}

                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}
                  onClick={() => setShowEmoji((s) => !s)}
                  title="Insert Emoji"
                >
                  <Smile size={17} />
                </button>

                <label
                  className="btn btn-sm"
                  style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', cursor: 'pointer' }}
                  title="Upload File or Photo"
                >
                  <Paperclip size={17} />
                  <input type="file" hidden onChange={handleUploadChatFile} />
                </label>

                <input
                  className="input"
                  style={{
                    background: 'rgba(255,255,255,0.14)',
                    color: '#fff',
                    borderColor: 'rgba(255,255,255,0.2)',
                  }}
                  placeholder={`Message ${activeConv.peer.name} securely...`}
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    socket?.emit('chat:typing', {
                      senderId: currentUser.id,
                      receiverId: activeConv.peer.id,
                      isTyping: e.target.value.length > 0,
                    });
                  }}
                />

                <button type="submit" className="btn btn-primary btn-sm" style={{ padding: '10px 14px' }}>
                  <Send size={15} />
                </button>
              </form>
            )}
          </>
        )}
      </div>

      {/* Password Modal for Hidden / Locked Chats */}
      {showLockModal && (
        <div className="modal-backdrop">
          <div className="modal-box" style={{ maxWidth: 400 }}>
            <h3 style={{ margin: '0 0 6px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
              <KeyRound size={18} color="#2563eb" />
              {pendingHidePeerId
                ? 'Set Hidden Chat Lock Password'
                : hasLockPassword
                ? 'Enter Password to View Hidden Chats'
                : 'Create Hidden Chat Password'}
            </h3>
            <p style={{ margin: '0 0 14px 0', fontSize: 13, color: 'var(--text-soft)' }}>
              {pendingHidePeerId
                ? 'Protect your hidden conversations with a lock password.'
                : hasLockPassword
                ? 'Enter your lock password to reveal and chat with hidden profiles.'
                : 'Set a password for your hidden chat vault.'}
            </p>

            {lockError && (
              <div
                style={{
                  background: '#fee2e2',
                  color: '#b91c1c',
                  padding: '8px 12px',
                  borderRadius: 8,
                  fontSize: 12.5,
                  marginBottom: 10,
                }}
              >
                {lockError}
              </div>
            )}

            <form onSubmit={handleVerifyOrSetLock}>
              <input
                className="input"
                type="password"
                autoFocus
                placeholder="Enter lock password"
                value={lockInput}
                onChange={(e) => setLockInput(e.target.value)}
                style={{ marginBottom: 14 }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setShowLockModal(false);
                    setPendingHidePeerId(null);
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Unlock / Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
