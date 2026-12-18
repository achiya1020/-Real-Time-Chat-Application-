const express = require('express');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { readDb, writeDb, sanitizeUser } = require('../store');

const router = express.Router();

router.post('/register', (req, res) => {
  const {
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
    location,
    industry,
  } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }

  const db = readDb();
  const normalizedEmail = String(email).trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const parts = String(name).trim().split(/\s+/);
  const firstName = parts[0] || '';
  const lastName = parts.slice(1).join(' ');

  const newUser = {
    id: `user-${uuidv4().slice(0, 8)}`,
    name: String(name).trim(),
    firstName,
    lastName,
    additionalName: '',
    pronunciation: '',
    gender: '',
    age: Number(age) || null,
    dob: dob || '',
    email: normalizedEmail,
    passwordHash: bcrypt.hashSync(password, 8),
    roleType: roleType || 'Student',
    purpose: purpose || 'Gain Connections',
    headline: `${roleType || 'Student'} | ${purpose || 'Networking & Career Growth'}`,
    currentPosition: roleType === 'Student' ? 'Student' : 'Professional',
    passion: `Passionate about ${purpose || 'learning and collaborating'}`,
    educationStatus: educationStatus || '',
    location: location || 'India',
    industry: industry || 'Technology',
    skills: Array.isArray(skills) ? skills : [],
    programmingLanguages: Array.isArray(programmingLanguages) ? programmingLanguages : [],
    avatar: '',
    resume: null,
    certificates: [],
    positions: [],
    connections: [],
    profileViews: 1,
    e2eeEnabled: true,
    chatLockPassword: '',
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  writeDb(db);

  const io = req.app.get('io');
  if (io) {
    io.emit('user:new', sanitizeUser(newUser));
  }

  return res.status(201).json({ user: sanitizeUser(newUser) });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const db = readDb();
  const normalizedEmail = String(email).trim().toLowerCase();
  const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  return res.json({ user: sanitizeUser(user) });
});

router.get('/me/:userId', (req, res) => {
  const db = readDb();
  const user = db.users.find((u) => u.id === req.params.userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  return res.json({ user: sanitizeUser(user) });
});

module.exports = router;
