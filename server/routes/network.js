const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readDb, writeDb, sanitizeUser } = require('../store');

const router = express.Router();

router.post('/connect', (req, res) => {
  const { senderId, targetId } = req.body;
  if (!senderId || !targetId || senderId === targetId) {
    return res.status(400).json({ error: 'Valid senderId and targetId are required.' });
  }

  const db = readDb();
  const sender = db.users.find((u) => u.id === senderId);
  const target = db.users.find((u) => u.id === targetId);
  if (!sender || !target) {
    return res.status(404).json({ error: 'User not found.' });
  }

  if ((sender.connections || []).includes(targetId)) {
    return res.json({ status: 'already_connected' });
  }

  const existingPending = db.notifications.find(
    (n) =>
      n.type === 'connection_request' &&
      n.senderId === senderId &&
      n.recipientId === targetId &&
      n.status === 'pending'
  );
  if (existingPending) {
    return res.json({ status: 'already_requested', notification: existingPending });
  }

  const notif = {
    id: `notif-${uuidv4().slice(0, 8)}`,
    recipientId: targetId,
    senderId,
    type: 'connection_request',
    message: `${sender.name} (${sender.roleType}) sent you a follow & connect request.`,
    status: 'pending',
    read: false,
    createdAt: new Date().toISOString(),
  };

  db.notifications.unshift(notif);
  writeDb(db);

  const io = req.app.get('io');
  if (io) {
    io.to(targetId).emit('notification:new', {
      ...notif,
      sender: sanitizeUser(sender),
    });
  }

  return res.status(201).json({ status: 'requested', notification: notif });
});

router.post('/respond', (req, res) => {
  const { notificationId, userId, action } = req.body;
  const db = readDb();
  const notifIdx = db.notifications.findIndex(
    (n) => n.id === notificationId && n.recipientId === userId
  );
  if (notifIdx === -1) {
    return res.status(404).json({ error: 'Connection request not found.' });
  }

  const notif = db.notifications[notifIdx];
  const senderIdx = db.users.findIndex((u) => u.id === notif.senderId);
  const recipientIdx = db.users.findIndex((u) => u.id === userId);
  if (senderIdx === -1 || recipientIdx === -1) {
    return res.status(404).json({ error: 'User not found.' });
  }

  notif.status = action === 'accept' ? 'accepted' : 'declined';
  notif.read = true;

  if (action === 'accept') {
    db.users[senderIdx].connections = Array.from(
      new Set([...(db.users[senderIdx].connections || []), userId])
    );
    db.users[recipientIdx].connections = Array.from(
      new Set([...(db.users[recipientIdx].connections || []), notif.senderId])
    );

    const acceptNotif = {
      id: `notif-${uuidv4().slice(0, 8)}`,
      recipientId: notif.senderId,
      senderId: userId,
      type: 'connection_accepted',
      message: `${db.users[recipientIdx].name} accepted your connection request. You can now chat!`,
      status: 'info',
      read: false,
      createdAt: new Date().toISOString(),
    };
    db.notifications.unshift(acceptNotif);

    const io = req.app.get('io');
    if (io) {
      io.to(notif.senderId).emit('notification:new', {
        ...acceptNotif,
        sender: sanitizeUser(db.users[recipientIdx]),
      });
      io.to(notif.senderId).emit('connection:updated', {
        peer: sanitizeUser(db.users[recipientIdx]),
      });
      io.to(userId).emit('connection:updated', {
        peer: sanitizeUser(db.users[senderIdx]),
      });
    }
  }

  writeDb(db);
  return res.json({
    status: notif.status,
    user: sanitizeUser(db.users[recipientIdx]),
  });
});

router.get('/notifications/:userId', (req, res) => {
  const db = readDb();
  const userMap = new Map(db.users.map((u) => [u.id, sanitizeUser(u)]));
  const items = db.notifications
    .filter((n) => n.recipientId === req.params.userId)
    .map((n) => ({
      ...n,
      sender: userMap.get(n.senderId) || null,
    }));

  return res.json({ notifications: items });
});

router.post('/notifications/:userId/read-all', (req, res) => {
  const db = readDb();
  db.notifications.forEach((n) => {
    if (n.recipientId === req.params.userId) {
      n.read = true;
    }
  });
  writeDb(db);
  return res.json({ ok: true });
});

router.get('/connections/:userId', (req, res) => {
  const db = readDb();
  const user = db.users.find((u) => u.id === req.params.userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  const connSet = new Set(user.connections || []);
  const connections = db.users.filter((u) => connSet.has(u.id)).map(sanitizeUser);
  const pendingSentIds = db.notifications
    .filter(
      (n) =>
        n.type === 'connection_request' &&
        n.senderId === req.params.userId &&
        n.status === 'pending'
    )
    .map((n) => n.recipientId);

  return res.json({ connections, pendingSentIds });
});

module.exports = router;
