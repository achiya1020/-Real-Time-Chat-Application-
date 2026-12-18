const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readDb, writeDb, sanitizeUser } = require('../store');
const { upload } = require('../middleware/upload');

const router = express.Router();

function getSettingKey(userId, peerId) {
  return `${userId}::${peerId}`;
}

function getChatSetting(db, userId, peerId) {
  const key = getSettingKey(userId, peerId);
  return (
    (db.chatSettings && db.chatSettings[key]) || {
      theme: 'ocean',
      archived: false,
      blocked: false,
      hidden: false,
    }
  );
}

router.get('/conversations/:userId', (req, res) => {
  const { userId } = req.params;
  const db = readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  const connIds = new Set(user.connections || []);
  const peers = db.users.filter((u) => connIds.has(u.id));

  const conversations = peers.map((peer) => {
    const thread = db.messages.filter(
      (m) =>
        (m.senderId === userId && m.receiverId === peer.id) ||
        (m.senderId === peer.id && m.receiverId === userId)
    );
    const lastMessage = thread[thread.length - 1] || null;
    const settings = getChatSetting(db, userId, peer.id);
    const peerBlockedMe = getChatSetting(db, peer.id, userId).blocked;

    return {
      peer: sanitizeUser(peer),
      lastMessage,
      settings,
      peerBlockedMe,
    };
  });

  return res.json({
    conversations,
    hasChatLockPassword: Boolean(user.chatLockPassword),
  });
});

router.get('/:userId/:peerId', (req, res) => {
  const { userId, peerId } = req.params;
  const db = readDb();

  const settings = getChatSetting(db, userId, peerId);
  const peerSettings = getChatSetting(db, peerId, userId);

  const thread = db.messages.filter(
    (m) =>
      (m.senderId === userId && m.receiverId === peerId) ||
      (m.senderId === peerId && m.receiverId === userId)
  );

  return res.json({
    messages: thread,
    settings,
    peerBlockedMe: Boolean(peerSettings.blocked),
  });
});

router.post('/send', (req, res) => {
  const { senderId, receiverId, ciphertext, iv, plainPreview, encrypted, attachment } = req.body;
  if (!senderId || !receiverId) {
    return res.status(400).json({ error: 'senderId and receiverId are required.' });
  }

  const db = readDb();
  const senderSetting = getChatSetting(db, senderId, receiverId);
  const receiverSetting = getChatSetting(db, receiverId, senderId);
  if (senderSetting.blocked || receiverSetting.blocked) {
    return res.status(403).json({ error: 'Messaging is unavailable because one user has blocked this chat.' });
  }

  const msg = {
    id: `msg-${uuidv4().slice(0, 8)}`,
    senderId,
    receiverId,
    ciphertext: ciphertext || '',
    iv: iv || '',
    plainPreview: plainPreview || '',
    encrypted: Boolean(encrypted),
    attachment: attachment || null,
    createdAt: new Date().toISOString(),
  };

  db.messages.push(msg);
  writeDb(db);

  const io = req.app.get('io');
  if (io) {
    io.to(receiverId).emit('message:new', msg);
    io.to(senderId).emit('message:new', msg);
  }

  return res.status(201).json({ message: msg });
});

router.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }
  return res.json({
    attachment: {
      name: req.file.originalname,
      url: `/uploads/${req.file.filename}`,
      mimeType: req.file.mimetype,
      size: req.file.size,
    },
  });
});

router.put('/chat-settings', (req, res) => {
  const { userId, peerId, theme, archived, blocked, hidden, lockPassword } = req.body;
  if (!userId || !peerId) {
    return res.status(400).json({ error: 'userId and peerId are required.' });
  }

  const db = readDb();
  db.chatSettings = db.chatSettings || {};
  const key = getSettingKey(userId, peerId);
  const current = getChatSetting(db, userId, peerId);

  if (lockPassword && String(lockPassword).trim()) {
    const userIdx = db.users.findIndex((u) => u.id === userId);
    if (userIdx !== -1) {
      db.users[userIdx].chatLockPassword = String(lockPassword).trim();
    }
  }

  const updated = {
    ...current,
    ...(theme !== undefined ? { theme } : {}),
    ...(typeof archived === 'boolean' ? { archived } : {}),
    ...(typeof blocked === 'boolean' ? { blocked } : {}),
    ...(typeof hidden === 'boolean' ? { hidden } : {}),
  };

  db.chatSettings[key] = updated;
  writeDb(db);

  return res.json({ settings: updated });
});

router.post('/verify-lock', (req, res) => {
  const { userId, password } = req.body;
  const db = readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  if (!user.chatLockPassword) {
    return res.json({ valid: true, needsSetup: true });
  }
  const valid = user.chatLockPassword === String(password || '').trim();
  return res.json({ valid, needsSetup: false });
});

module.exports = router;
