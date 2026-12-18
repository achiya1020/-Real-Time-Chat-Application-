const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readDb, writeDb, sanitizeUser } = require('../store');
const { upload } = require('../middleware/upload');

const router = express.Router();

router.get('/', (req, res) => {
  const { q = '', role = '', exclude = '' } = req.query;
  const db = readDb();
  const query = String(q).trim().toLowerCase();
  const roleFilter = String(role).trim().toLowerCase();

  const users = db.users
    .filter((u) => (exclude ? u.id !== exclude : true))
    .filter((u) => {
      if (roleFilter && roleFilter !== 'all') {
        return (u.roleType || '').toLowerCase() === roleFilter;
      }
      return true;
    })
    .filter((u) => {
      if (!query) return true;
      const haystack = [
        u.name,
        u.headline,
        u.currentPosition,
        u.educationStatus,
        u.location,
        u.industry,
        ...(u.skills || []),
        ...(u.programmingLanguages || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    })
    .map(sanitizeUser);

  return res.json({ users });
});

router.get('/:id', (req, res) => {
  const { viewerId } = req.query;
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'User not found.' });
  }

  if (viewerId && viewerId !== req.params.id) {
    db.users[idx].profileViews = (db.users[idx].profileViews || 0) + 1;
    const viewer = db.users.find((u) => u.id === viewerId);
    if (viewer) {
      const notif = {
        id: `notif-${uuidv4().slice(0, 8)}`,
        recipientId: req.params.id,
        senderId: viewer.id,
        type: 'profile_view',
        message: `${viewer.name} viewed your profile.`,
        status: 'info',
        read: false,
        createdAt: new Date().toISOString(),
      };
      db.notifications.unshift(notif);
      const io = req.app.get('io');
      if (io) {
        io.to(req.params.id).emit('notification:new', {
          ...notif,
          sender: sanitizeUser(viewer),
        });
        io.to(req.params.id).emit('profile:views', {
          userId: req.params.id,
          profileViews: db.users[idx].profileViews,
        });
      }
    }
    writeDb(db);
  }

  const userPosts = db.posts
    .filter((p) => p.authorId === req.params.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const userMap = new Map(db.users.map((u) => [u.id, sanitizeUser(u)]));
  const enrichedPosts = userPosts.map((p) => ({
    ...p,
    author: userMap.get(p.authorId) || null,
    comments: (p.comments || []).map((c) => ({
      ...c,
      author: userMap.get(c.userId) || null,
    })),
  }));

  const postImpressions = userPosts.reduce((sum, p) => {
    const likes = (p.likes || []).length;
    const comments = (p.comments || []).length;
    const shares = p.sharesCount || 0;
    return sum + 25 + likes * 14 + comments * 20 + shares * 30;
  }, 0);

  return res.json({
    user: sanitizeUser(db.users[idx]),
    postsCount: userPosts.length,
    postImpressions,
    userPosts: enrichedPosts,
  });
});

router.put('/:id/preferences', (req, res) => {
  const { name, location, industry, e2eeEnabled, chatLockPassword } = req.body;
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'User not found.' });
  }

  if (name !== undefined && String(name).trim()) {
    db.users[idx].name = String(name).trim();
  }
  if (location !== undefined) db.users[idx].location = String(location).trim();
  if (industry !== undefined) db.users[idx].industry = String(industry).trim();
  if (typeof e2eeEnabled === 'boolean') db.users[idx].e2eeEnabled = e2eeEnabled;
  if (chatLockPassword !== undefined && String(chatLockPassword).trim() !== '') {
    db.users[idx].chatLockPassword = String(chatLockPassword).trim();
  }

  writeDb(db);
  return res.json({ user: sanitizeUser(db.users[idx]) });
});

router.put('/:id/basic-info', (req, res) => {
  const {
    firstName,
    lastName,
    additionalName,
    pronunciation,
    gender,
    headline,
    currentPosition,
    passion,
    educationStatus,
    skills,
    programmingLanguages,
    roleType,
    purpose,
  } = req.body;

  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'User not found.' });
  }

  const user = db.users[idx];
  if (firstName !== undefined) user.firstName = String(firstName).trim();
  if (lastName !== undefined) user.lastName = String(lastName).trim();
  if (additionalName !== undefined) user.additionalName = String(additionalName).trim();
  if (pronunciation !== undefined) user.pronunciation = String(pronunciation).trim();
  if (gender !== undefined) user.gender = String(gender).trim();
  if (headline !== undefined) user.headline = String(headline).trim();
  if (currentPosition !== undefined) user.currentPosition = String(currentPosition).trim();
  if (passion !== undefined) user.passion = String(passion).trim();
  if (educationStatus !== undefined) user.educationStatus = String(educationStatus).trim();
  if (roleType !== undefined) user.roleType = String(roleType).trim();
  if (purpose !== undefined) user.purpose = String(purpose).trim();
  if (Array.isArray(skills)) user.skills = skills;
  if (Array.isArray(programmingLanguages)) user.programmingLanguages = programmingLanguages;

  const fullName = [user.firstName, user.additionalName, user.lastName].filter(Boolean).join(' ').trim();
  if (fullName) {
    user.name = fullName;
  }

  writeDb(db);
  return res.json({ user: sanitizeUser(user) });
});

router.post('/:id/positions', (req, res) => {
  const {
    jobTitle,
    organization,
    location,
    locationType,
    employmentType,
    jobSource,
    currentlyWorking,
    startMonth,
    startYear,
    endMonth,
    endYear,
    skills,
  } = req.body;

  if (!jobTitle || !organization) {
    return res.status(400).json({ error: 'Job title and organization are required.' });
  }

  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'User not found.' });
  }

  const position = {
    id: `pos-${uuidv4().slice(0, 8)}`,
    jobTitle: String(jobTitle).trim(),
    organization: String(organization).trim(),
    location: String(location || '').trim(),
    locationType: locationType || 'On-site',
    employmentType: employmentType || 'Full-time',
    jobSource: jobSource || 'LinkedIn',
    currentlyWorking: Boolean(currentlyWorking),
    startMonth: startMonth || '',
    startYear: startYear || '',
    endMonth: currentlyWorking ? '' : endMonth || '',
    endYear: currentlyWorking ? '' : endYear || '',
    skills: Array.isArray(skills) ? skills : [],
  };

  db.users[idx].positions = db.users[idx].positions || [];
  db.users[idx].positions.unshift(position);

  if (position.currentlyWorking) {
    db.users[idx].currentPosition = `${position.jobTitle} at ${position.organization}`;
  }

  if (position.skills.length > 0) {
    const existing = new Set(db.users[idx].skills || []);
    position.skills.forEach((s) => existing.add(s));
    db.users[idx].skills = Array.from(existing);
  }

  writeDb(db);
  return res.status(201).json({ user: sanitizeUser(db.users[idx]), position });
});

router.delete('/:id/positions/:posId', (req, res) => {
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'User not found.' });
  }
  db.users[idx].positions = (db.users[idx].positions || []).filter(
    (p) => p.id !== req.params.posId
  );
  writeDb(db);
  return res.json({ user: sanitizeUser(db.users[idx]) });
});

router.post('/:id/upload-avatar', upload.single('avatar'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file uploaded.' });
  }
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'User not found.' });
  }
  db.users[idx].avatar = `/uploads/${req.file.filename}`;
  writeDb(db);
  return res.json({ user: sanitizeUser(db.users[idx]) });
});

router.post('/:id/upload-resume', upload.single('resume'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No resume file uploaded.' });
  }
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'User not found.' });
  }
  db.users[idx].resume = {
    name: req.file.originalname,
    url: `/uploads/${req.file.filename}`,
    uploadedAt: new Date().toISOString(),
  };
  writeDb(db);
  return res.json({ user: sanitizeUser(db.users[idx]) });
});

router.post('/:id/upload-certificate', upload.single('certificate'), (req, res) => {
  const { title, issuer, date } = req.body;
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'User not found.' });
  }
  const cert = {
    id: `cert-${uuidv4().slice(0, 8)}`,
    title: title || (req.file ? req.file.originalname : 'Certificate'),
    issuer: issuer || 'Verified Organization',
    date: date || new Date().toISOString().slice(0, 7),
    fileUrl: req.file ? `/uploads/${req.file.filename}` : '',
    fileName: req.file ? req.file.originalname : '',
  };
  db.users[idx].certificates = db.users[idx].certificates || [];
  db.users[idx].certificates.unshift(cert);
  writeDb(db);
  return res.status(201).json({ user: sanitizeUser(db.users[idx]), certificate: cert });
});

const ALLOWED_SECTIONS = [
  'educations',
  'projects',
  'featured',
  'courses',
  'recommendations',
  'languages',
  'organizations',
  'influencers',
];

router.post('/:id/sections/:section', (req, res) => {
  const { id, section } = req.params;
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'User not found.' });
  }

  if (section === 'skills') {
    const skillName = String(req.body.skill || '').trim();
    if (!skillName) {
      return res.status(400).json({ error: 'Skill name is required.' });
    }
    const set = new Set(db.users[idx].skills || []);
    set.add(skillName);
    db.users[idx].skills = Array.from(set);
    writeDb(db);
    return res.status(201).json({ user: sanitizeUser(db.users[idx]) });
  }

  if (!ALLOWED_SECTIONS.includes(section)) {
    return res.status(400).json({ error: 'Invalid profile section.' });
  }

  const item = {
    id: `${section.slice(0, 4)}-${uuidv4().slice(0, 8)}`,
    ...req.body,
    createdAt: new Date().toISOString(),
  };

  db.users[idx][section] = db.users[idx][section] || [];
  db.users[idx][section].unshift(item);

  if (section === 'educations' && item.school) {
    db.users[idx].educationStatus = [item.degree, item.school, item.years].filter(Boolean).join(', ');
  }

  writeDb(db);
  return res.status(201).json({ user: sanitizeUser(db.users[idx]), item });
});

router.delete('/:id/sections/:section/:itemId', (req, res) => {
  const { id, section, itemId } = req.params;
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'User not found.' });
  }
  if (ALLOWED_SECTIONS.includes(section)) {
    db.users[idx][section] = (db.users[idx][section] || []).filter((x) => x.id !== itemId);
    writeDb(db);
  }
  return res.json({ user: sanitizeUser(db.users[idx]) });
});

module.exports = router;
