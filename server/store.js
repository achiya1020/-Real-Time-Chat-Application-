const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function createInitialData() {
  const passwordHash = bcrypt.hashSync('Password@123', 8);

  const users = [
    {
      id: 'user-aarav',
      name: 'Aarav Sharma',
      firstName: 'Aarav',
      lastName: 'Sharma',
      additionalName: '',
      pronunciation: 'Aa-rav Shar-ma',
      gender: 'Male',
      age: 21,
      dob: '2005-04-12',
      email: 'aarav@qubrik.in',
      passwordHash,
      roleType: 'Student',
      purpose: 'Seeking Internship',
      headline: 'CS Undergraduate | Full-Stack Developer & AI Enthusiast',
      currentPosition: 'Software Engineering Intern at Qubrik',
      passion: 'Building scalable real-time web applications and collaborative AI tools',
      educationStatus: 'B.Tech in Computer Science, DTU New Delhi (2023 - 2027)',
      location: 'New Delhi, India',
      industry: 'Software Development',
      skills: ['React', 'Node.js', 'Socket.IO', 'MongoDB', 'System Design', 'REST APIs'],
      programmingLanguages: ['JavaScript', 'TypeScript', 'Python', 'C++'],
      avatar: '',
      resume: {
        name: 'Aarav_Sharma_SWE_Resume.pdf',
        url: '',
        uploadedAt: '2026-12-10T10:00:00.000Z',
      },
      certificates: [
        {
          id: 'cert-1',
          title: 'Google Cloud Generative AI Fundamentals',
          issuer: 'Google Cloud',
          date: '2026-09',
          fileUrl: '',
          fileName: 'GCP_GenAI_Cert.pdf',
        },
        {
          id: 'cert-2',
          title: 'Full-Stack Web Engineering Certificate',
          issuer: 'Meta / Coursera',
          date: '2026-06',
          fileUrl: '',
          fileName: 'Meta_FullStack.pdf',
        },
      ],
      positions: [
        {
          id: 'pos-1',
          jobTitle: 'Software Engineering Intern',
          organization: 'Qubrik',
          location: 'New Delhi, India',
          locationType: 'Hybrid',
          employmentType: 'Internship',
          jobSource: 'LinkedIn',
          currentlyWorking: true,
          startMonth: 'December',
          startYear: '2026',
          endMonth: '',
          endYear: '',
          skills: ['React', 'Node.js', 'Socket.IO', 'REST APIs'],
        },
      ],
      connections: ['user-priya', 'user-rohan'],
      profileViews: 148,
      e2eeEnabled: true,
      chatLockPassword: '',
      createdAt: '2026-12-01T08:00:00.000Z',
    },
    {
      id: 'user-priya',
      name: 'Priya Nair',
      firstName: 'Priya',
      lastName: 'Nair',
      additionalName: '',
      pronunciation: 'Pree-ya Na-ir',
      gender: 'Female',
      age: 26,
      dob: '2000-08-19',
      email: 'priya@google-community.dev',
      passwordHash,
      roleType: 'Professional',
      purpose: 'Career & Mentoring',
      headline: 'Software Engineer at Google | Campus & Intern Mentor',
      currentPosition: 'Software Engineer II at Google',
      passion: 'Mentoring college interns and building distributed cloud systems',
      educationStatus: 'M.Tech in AI & Systems, IIT Delhi (2022)',
      location: 'Bengaluru, India',
      industry: 'Cloud & Artificial Intelligence',
      skills: ['Distributed Systems', 'Kubernetes', 'Machine Learning', 'Go', 'TensorFlow'],
      programmingLanguages: ['Python', 'Go', 'Java', 'TypeScript'],
      avatar: '',
      resume: {
        name: 'Priya_Nair_Google_Profile.pdf',
        url: '',
        uploadedAt: '2026-11-15T10:00:00.000Z',
      },
      certificates: [
        {
          id: 'cert-3',
          title: 'Google Professional Cloud Architect',
          issuer: 'Google',
          date: '2025-11',
          fileUrl: '',
          fileName: 'Google_Cloud_Architect.pdf',
        },
      ],
      positions: [
        {
          id: 'pos-2',
          jobTitle: 'Software Engineer II',
          organization: 'Google',
          location: 'Bengaluru, India',
          locationType: 'Hybrid',
          employmentType: 'Full-time',
          jobSource: 'Company Website',
          currentlyWorking: true,
          startMonth: 'July',
          startYear: '2024',
          endMonth: '',
          endYear: '',
          skills: ['Go', 'Kubernetes', 'Distributed Systems'],
        },
      ],
      connections: ['user-aarav'],
      profileViews: 512,
      e2eeEnabled: true,
      chatLockPassword: '',
      createdAt: '2026-11-01T08:00:00.000Z',
    },
    {
      id: 'user-rohan',
      name: 'Rohan Verma',
      firstName: 'Rohan',
      lastName: 'Verma',
      additionalName: '',
      pronunciation: 'Ro-han Ver-ma',
      gender: 'Male',
      age: 22,
      dob: '2004-02-25',
      email: 'rohan@student.edu',
      passwordHash,
      roleType: 'Student',
      purpose: 'Gain Connections',
      headline: 'Final Year IT Student | UI/UX & Frontend Specialist',
      currentPosition: 'Product Design & Frontend Lead at CampusHub',
      passion: 'Designing human-centric interfaces and real-time collaborative workspaces',
      educationStatus: 'B.Tech Information Technology, NSUT Delhi (2023 - 2027)',
      location: 'New Delhi, India',
      industry: 'Design & Web Engineering',
      skills: ['Figma', 'React', 'Tailwind CSS', 'TypeScript', 'UI/UX Design'],
      programmingLanguages: ['JavaScript', 'TypeScript', 'HTML/CSS', 'Python'],
      avatar: '',
      resume: null,
      certificates: [
        {
          id: 'cert-4',
          title: 'Google UX Design Specialization',
          issuer: 'Google',
          date: '2026-04',
          fileUrl: '',
          fileName: 'Google_UX_Cert.pdf',
        },
      ],
      positions: [],
      connections: ['user-aarav'],
      profileViews: 89,
      e2eeEnabled: true,
      chatLockPassword: '',
      createdAt: '2026-12-03T08:00:00.000Z',
    },
    {
      id: 'user-ananya',
      name: 'Ananya Gupta',
      firstName: 'Ananya',
      lastName: 'Gupta',
      additionalName: '',
      pronunciation: 'A-nan-ya Gup-ta',
      gender: 'Female',
      age: 24,
      dob: '2002-11-03',
      email: 'ananya@qubrik.in',
      passwordHash,
      roleType: 'Professional',
      purpose: 'Hiring & Networking',
      headline: 'Technical Recruiter & Engineering Lead at Qubrik New Delhi',
      currentPosition: 'Engineering Lead at Qubrik',
      passion: 'Helping young developers launch impactful careers in startups',
      educationStatus: 'B.E. Computer Science, BITS Pilani (2024)',
      location: 'New Delhi, India',
      industry: 'Information Technology',
      skills: ['Talent Acquisition', 'Full-Stack Architecture', 'Agile', 'PostgreSQL', 'Node.js'],
      programmingLanguages: ['JavaScript', 'Python', 'SQL'],
      avatar: '',
      resume: null,
      certificates: [],
      positions: [
        {
          id: 'pos-3',
          jobTitle: 'Engineering Lead',
          organization: 'Qubrik',
          location: 'New Delhi, India',
          locationType: 'On-site',
          employmentType: 'Full-time',
          jobSource: 'LinkedIn',
          currentlyWorking: true,
          startMonth: 'March',
          startYear: '2025',
          endMonth: '',
          endYear: '',
          skills: ['Node.js', 'PostgreSQL', 'Agile'],
        },
      ],
      connections: [],
      profileViews: 320,
      e2eeEnabled: true,
      chatLockPassword: '',
      createdAt: '2026-12-02T08:00:00.000Z',
    },
    {
      id: 'user-kabir',
      name: 'Kabir Mehta',
      firstName: 'Kabir',
      lastName: 'Mehta',
      additionalName: '',
      pronunciation: 'Ka-beer Meh-ta',
      gender: 'Male',
      age: 20,
      dob: '2006-07-14',
      email: 'kabir@student.edu',
      passwordHash,
      roleType: 'Student',
      purpose: 'Seeking Internship',
      headline: 'Data Science & Backend Student | Competitive Programmer',
      currentPosition: 'Open Source Contributor',
      passion: 'Solving algorithmic problems and building FastAPI microservices',
      educationStatus: 'B.Sc. Computer Science, Delhi University (2024 - 2027)',
      location: 'Gurugram, India',
      industry: 'Data Science & AI',
      skills: ['Python', 'FastAPI', 'SQL', 'Data Structures', 'Machine Learning'],
      programmingLanguages: ['Python', 'C++', 'Java', 'SQL'],
      avatar: '',
      resume: null,
      certificates: [],
      positions: [],
      connections: [],
      profileViews: 64,
      e2eeEnabled: true,
      chatLockPassword: '',
      createdAt: '2026-12-05T08:00:00.000Z',
    },
  ];

  const posts = [
    {
      id: 'post-1',
      authorId: 'user-priya',
      content:
        'Google STEP & Software Engineering Internships 2027 applications are now open for pre-final and final year students! Focus on strong DSA fundamentals, clean system design, and real projects with live collaboration. Drop your resume link or connect with me if you want a portfolio review.',
      tag: 'Internship Alert',
      attachment: null,
      likes: ['user-aarav', 'user-rohan'],
      comments: [
        {
          id: 'c-1',
          userId: 'user-aarav',
          userName: 'Aarav Sharma',
          text: 'Thank you so much for sharing this! Just updated my resume and projects on Chat With Everyone.',
          createdAt: '2026-12-18T05:30:00.000Z',
        },
      ],
      createdAt: '2026-12-18T04:45:00.000Z',
    },
    {
      id: 'post-2',
      authorId: 'user-ananya',
      content:
        'At Qubrik New Delhi, our new intern cohort is building real-time communication and AI-powered networking systems. Remember: teamwork, proactive communication, and modular clean code matter most when delivering under tight deadlines!',
      tag: 'Qubrik Engineering',
      attachment: null,
      likes: ['user-aarav'],
      comments: [],
      createdAt: '2026-12-18T03:15:00.000Z',
    },
    {
      id: 'post-3',
      authorId: 'user-rohan',
      content:
        'Just shipped a new Instagram-inspired encrypted chat theme pack and responsive profile card layout! Feedback from fellow students and professionals is always welcome.',
      tag: 'UI/UX Showcase',
      attachment: null,
      likes: ['user-aarav', 'user-priya'],
      comments: [],
      createdAt: '2026-12-17T18:20:00.000Z',
    },
  ];

  const news = [
    {
      id: 'news-1',
      title: 'Google Announces 2027 Summer Internships for AI & Full-Stack Roles',
      source: 'TechCareer Daily',
      category: 'Internships',
      relatedUserId: 'user-priya',
      summary: 'Students with real-time web, Python, and cloud project experience are encouraged to apply early.',
      publishedAt: '2026-12-18T06:00:00.000Z',
    },
    {
      id: 'news-2',
      title: 'Qubrik New Delhi Expands Student Innovation Program',
      source: 'India Startup Wire',
      category: 'Company News',
      relatedUserId: 'user-ananya',
      summary: 'Qubrik launches dual-track internship sprints focused on real-time messaging & AI assistants.',
      publishedAt: '2026-12-18T05:10:00.000Z',
    },
    {
      id: 'news-3',
      title: 'End-to-End Encryption Becomes Standard in Modern Professional Platforms',
      source: 'CyberSec Weekly',
      category: 'Security',
      relatedUserId: 'user-aarav',
      summary: 'Web Crypto AES-GCM and locked chat vaults help professionals safeguard sensitive project files.',
      publishedAt: '2026-12-18T04:00:00.000Z',
    },
    {
      id: 'news-4',
      title: 'Voice-First AI Assistants Boost Student Interview Prep by 40%',
      source: 'AI Insider',
      category: 'Artificial Intelligence',
      relatedUserId: 'user-rohan',
      summary: 'Interactive AI voice mode helps candidates rehearse technical & behavioral interviews naturally.',
      publishedAt: '2026-12-18T02:30:00.000Z',
    },
  ];

  const notifications = [
    {
      id: 'notif-1',
      recipientId: 'user-aarav',
      senderId: 'user-kabir',
      type: 'connection_request',
      message: 'Kabir Mehta wants to connect with you.',
      status: 'pending',
      read: false,
      createdAt: '2026-12-18T06:10:00.000Z',
    },
    {
      id: 'notif-2',
      recipientId: 'user-aarav',
      senderId: 'user-priya',
      type: 'post_like',
      message: 'Priya Nair liked your recent portfolio update.',
      status: 'info',
      read: false,
      createdAt: '2026-12-18T05:00:00.000Z',
    },
  ];

  const messages = [
    {
      id: 'msg-1',
      senderId: 'user-priya',
      receiverId: 'user-aarav',
      ciphertext: '',
      iv: '',
      plainPreview: 'Hi Aarav! Great seeing your Qubrik internship update. Feel free to send your resume here anytime.',
      encrypted: true,
      attachment: null,
      createdAt: '2026-12-18T05:40:00.000Z',
    },
    {
      id: 'msg-2',
      senderId: 'user-rohan',
      receiverId: 'user-aarav',
      ciphertext: '',
      iv: '',
      plainPreview: 'Hey Aarav, let us sync on the real-time chat module today!',
      encrypted: true,
      attachment: null,
      createdAt: '2026-12-18T06:15:00.000Z',
    },
  ];

  // Per-user chat preferences keyed by `${userId}::${peerId}`
  const chatSettings = {
    'user-aarav::user-priya': {
      theme: 'ocean',
      archived: false,
      blocked: false,
      hidden: false,
    },
    'user-aarav::user-rohan': {
      theme: 'sunset',
      archived: false,
      blocked: false,
      hidden: false,
    },
  };

  return {
    users,
    posts,
    news,
    notifications,
    messages,
    chatSettings,
  };
}

function readDb() {
  ensureDataDir();
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialData();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

function writeDb(data) {
  ensureDataDir();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...rest } = user;
  return {
    ...rest,
    hasChatLockPassword: Boolean(user.chatLockPassword),
    chatLockPassword: undefined,
  };
}

module.exports = {
  readDb,
  writeDb,
  sanitizeUser,
};
