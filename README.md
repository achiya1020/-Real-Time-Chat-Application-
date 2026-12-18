# Chat With Everyone

A full-stack real-time professional networking, encrypted chat, and AI career assistant platform built with **React + Vite**, **Node.js + Express**, **Socket.IO**, and **Web Crypto API (AES-GCM)**.

## Project Structure (Modular by Feature)

### Backend (`server/`)
- `server/index.js` — Express + HTTP + Socket.IO entry point (serves API, uploads, and production client build)
- `server/store.js` — Persistent JSON database (`server/data/db.json`) with pre-seeded demo users, posts, news, notifications, and chat threads
- `server/middleware/upload.js` — Multer file upload handler for avatars, resumes, certificates, post attachments, and chat files
- `server/routes/auth.js` — Sign Up (2-step account & profile creation) and Sign In
- `server/routes/users.js` — Search users, view profile (increments profile views), Account Preferences, Edit Basic Info, Add Position, Resume/Certificate/Avatar uploads
- `server/routes/network.js` — Follow/Connect requests, Accept/Decline responses, and real-time Notifications
- `server/routes/posts.js` — LinkedIn-style feed posts, image/file uploads, likes, comments, and Daily Updated News
- `server/routes/messages.js` — 1-to-1 encrypted messaging, Instagram chat themes, Archive, Block, and password-locked Hidden chats
- `server/routes/ai.js` — AI Mode career, internship, resume, and coding assistant
- `server/socket/chatSocket.js` — Real-time Socket.IO presence, typing indicators, and audio/video call signaling

### Frontend (`client/src/`)
- `client/src/pages/AuthPage.jsx` — Stylish "Chat With Everyone" Sign In & 2-step Create Account flow
- `client/src/pages/HomeFeedPage.jsx` — Real-time feed, Google/Qubrik internship updates, quick composer, likes & comments
- `client/src/pages/NetworkPage.jsx` — Search people, Student/Professional filters, Follow/Connect requests
- `client/src/pages/PostPage.jsx` — Dedicated Post & photo/file upload view
- `client/src/pages/NotificationsPage.jsx` — Real-time connection requests & activity alerts
- `client/src/pages/SettingsPage.jsx` — Account Preferences (Name, Location, Industry, E2EE & Chat Lock Password)
- `client/src/pages/EditBasicInfoPage.jsx` — First/Last/Additional name, Pronunciation, Gender, Headline, Current Position
- `client/src/pages/AddPositionPage.jsx` — Job title, Organization, Location type, Employment type, Source, "Currently work here" date highlighting, and real-time spelling skill autocomplete
- `client/src/pages/ProfileDetailPage.jsx` — Full profile with Resume & Certificate uploads/downloads and Profile Views counter
- `client/src/pages/MessagesPage.jsx` — Encrypted 1-to-1 chat, Instagram themes, Emoji picker, File upload, Audio/Video calls, Archive, Block, and password-protected Hidden chats
- `client/src/pages/AiModePage.jsx` — Gemini-style AI Mode + AI Voice Mode (speech recognition & spoken replies)

## How to Run

1. Start both backend and frontend in development mode:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API & Socket.IO: `http://localhost:5000`

2. Or build and run as a single production server:
   ```bash
   npm run build
   npm start
   ```
   - App & API: `http://localhost:5000`

## Demo Accounts (Password: `Password@123`)
- `aarav@qubrik.in` (Student — Qubrik Intern)
- `priya@google-community.dev` (Professional — Google SWE)
- `kabir@student.edu` (Student — Seeking Internship)
