const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readDb, writeDb, sanitizeUser } = require('../store');
const { upload } = require('../middleware/upload');

const router = express.Router();

function enrichPost(post, userMap) {
  return {
    ...post,
    author: userMap.get(post.authorId) || null,
    comments: (post.comments || []).map((c) => ({
      ...c,
      author: userMap.get(c.userId) || null,
    })),
  };
}

router.get('/', (req, res) => {
  const db = readDb();
  const userMap = new Map(db.users.map((u) => [u.id, sanitizeUser(u)]));
  const posts = db.posts
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((p) => enrichPost(p, userMap));
  return res.json({ posts });
});

router.post('/', upload.single('attachment'), (req, res) => {
  const { authorId, content, tag } = req.body;
  if (!authorId || (!content && !req.file)) {
    return res.status(400).json({ error: 'Post content or attachment is required.' });
  }

  const db = readDb();
  const author = db.users.find((u) => u.id === authorId);
  if (!author) {
    return res.status(404).json({ error: 'Author not found.' });
  }

  const newPost = {
    id: `post-${uuidv4().slice(0, 8)}`,
    authorId,
    content: String(content || '').trim(),
    tag: tag || 'Community Update',
    attachment: req.file
      ? {
          name: req.file.originalname,
          url: `/uploads/${req.file.filename}`,
          mimeType: req.file.mimetype,
        }
      : null,
    likes: [],
    comments: [],
    createdAt: new Date().toISOString(),
  };

  db.posts.unshift(newPost);
  writeDb(db);

  const userMap = new Map(db.users.map((u) => [u.id, sanitizeUser(u)]));
  const enriched = enrichPost(newPost, userMap);

  const io = req.app.get('io');
  if (io) {
    io.emit('post:new', enriched);
  }

  return res.status(201).json({ post: enriched });
});

router.post('/:id/like', (req, res) => {
  const { userId } = req.body;
  const db = readDb();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) {
    return res.status(404).json({ error: 'Post not found.' });
  }

  const likes = new Set(post.likes || []);
  let liked = false;
  if (likes.has(userId)) {
    likes.delete(userId);
  } else {
    likes.add(userId);
    liked = true;
  }
  post.likes = Array.from(likes);

  if (liked && post.authorId !== userId) {
    const liker = db.users.find((u) => u.id === userId);
    if (liker) {
      const notif = {
        id: `notif-${uuidv4().slice(0, 8)}`,
        recipientId: post.authorId,
        senderId: userId,
        type: 'post_like',
        message: `${liker.name} liked your post.`,
        status: 'info',
        read: false,
        createdAt: new Date().toISOString(),
      };
      db.notifications.unshift(notif);
      const io = req.app.get('io');
      if (io) {
        io.to(post.authorId).emit('notification:new', {
          ...notif,
          sender: sanitizeUser(liker),
        });
      }
    }
  }

  writeDb(db);

  const userMap = new Map(db.users.map((u) => [u.id, sanitizeUser(u)]));
  const enriched = enrichPost(post, userMap);
  const io = req.app.get('io');
  if (io) {
    io.emit('post:updated', enriched);
  }

  return res.json({ post: enriched });
});

router.post('/:id/comment', (req, res) => {
  const { userId, text } = req.body;
  if (!userId || !text || !String(text).trim()) {
    return res.status(400).json({ error: 'Comment text is required.' });
  }
  const db = readDb();
  const post = db.posts.find((p) => p.id === req.params.id);
  const user = db.users.find((u) => u.id === userId);
  if (!post || !user) {
    return res.status(404).json({ error: 'Post or user not found.' });
  }

  const comment = {
    id: `c-${uuidv4().slice(0, 8)}`,
    userId,
    userName: user.name,
    text: String(text).trim(),
    createdAt: new Date().toISOString(),
  };

  post.comments = post.comments || [];
  post.comments.push(comment);

  if (post.authorId !== userId) {
    const notif = {
      id: `notif-${uuidv4().slice(0, 8)}`,
      recipientId: post.authorId,
      senderId: userId,
      type: 'post_comment',
      message: `${user.name} commented on your post: "${comment.text.slice(0, 45)}"`,
      status: 'info',
      read: false,
      createdAt: new Date().toISOString(),
    };
    db.notifications.unshift(notif);
    const io = req.app.get('io');
    if (io) {
      io.to(post.authorId).emit('notification:new', {
        ...notif,
        sender: sanitizeUser(user),
      });
    }
  }

  writeDb(db);
  const userMap = new Map(db.users.map((u) => [u.id, sanitizeUser(u)]));
  const enriched = enrichPost(post, userMap);
  const io = req.app.get('io');
  if (io) {
    io.emit('post:updated', enriched);
  }
  return res.status(201).json({ post: enriched });
});

router.post('/:id/share', (req, res) => {
  const { userId, commentary = '' } = req.body;
  if (!userId) {
    return res.status(400).json({ error: 'userId is required.' });
  }

  const db = readDb();
  const original = db.posts.find((p) => p.id === req.params.id);
  const sharer = db.users.find((u) => u.id === userId);
  if (!original || !sharer) {
    return res.status(404).json({ error: 'Post or user not found.' });
  }

  original.sharesCount = (original.sharesCount || 0) + 1;
  const origAuthor = db.users.find((u) => u.id === original.authorId);

  const sharedPost = {
    id: `post-${uuidv4().slice(0, 8)}`,
    authorId: userId,
    content: String(commentary || '').trim(),
    tag: 'Shared Post',
    attachment: null,
    sharedFrom: {
      id: original.id,
      authorId: original.authorId,
      authorName: origAuthor ? origAuthor.name : 'Community Member',
      authorHeadline: origAuthor ? origAuthor.headline : '',
      content: original.content,
      attachment: original.attachment || null,
      createdAt: original.createdAt,
    },
    likes: [],
    comments: [],
    sharesCount: 0,
    createdAt: new Date().toISOString(),
  };

  db.posts.unshift(sharedPost);

  if (original.authorId !== userId && origAuthor) {
    const notif = {
      id: `notif-${uuidv4().slice(0, 8)}`,
      recipientId: original.authorId,
      senderId: userId,
      type: 'post_share',
      message: `${sharer.name} shared your post with everyone!`,
      status: 'info',
      read: false,
      createdAt: new Date().toISOString(),
    };
    db.notifications.unshift(notif);
    const io = req.app.get('io');
    if (io) {
      io.to(original.authorId).emit('notification:new', {
        ...notif,
        sender: sanitizeUser(sharer),
      });
    }
  }

  writeDb(db);
  const userMap = new Map(db.users.map((u) => [u.id, sanitizeUser(u)]));
  const enrichedShared = enrichPost(sharedPost, userMap);
  const enrichedOrig = enrichPost(original, userMap);

  const io = req.app.get('io');
  if (io) {
    io.emit('post:new', enrichedShared);
    io.emit('post:updated', enrichedOrig);
  }

  return res.status(201).json({ post: enrichedShared, originalPost: enrichedOrig });
});

router.get('/news', (req, res) => {
  const { userId } = req.query;
  const db = readDb();
  const userMap = new Map(db.users.map((u) => [u.id, sanitizeUser(u)]));
  const currentUser = userId ? db.users.find((u) => u.id === userId) : null;
  const connSet = new Set(currentUser ? currentUser.connections || [] : []);

  const items = (db.news || []).map((n) => {
    const relatedUser = n.relatedUserId ? userMap.get(n.relatedUserId) || null : null;
    return {
      ...n,
      relatedUser,
      isFromConnection: Boolean(n.relatedUserId && connSet.has(n.relatedUserId)),
    };
  });

  return res.json({ news: items });
});

module.exports = router;
