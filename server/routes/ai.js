const express = require('express');
const { readDb, sanitizeUser } = require('../store');

const router = express.Router();

function hasAny(q, words) {
  return words.some((w) => q.includes(w));
}

async function callGeminiApi(apiKey, prompt, user, history) {
  const userProfileSummary = user
    ? `User: ${user.name}, Role: ${user.roleType}, Skills: ${(user.skills || []).join(', ')}.`
    : '';

  const contents = [
    ...(history || []).slice(-6).map((h) => ({
      role: h.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(h.text || '') }],
    })),
    { role: 'user', parts: [{ text: prompt }] },
  ];

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: `You are Gemini AI inside Chat With Everyone. Answer the user's exact question clearly, accurately, and naturally like a normal AI assistant. Do not repeat their profile back unless asked. ${userProfileSummary}`,
            },
          ],
        },
        contents,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API HTTP ${response.status}`);
  }
  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty Gemini response');
  return text;
}

function tryEvaluateMath(raw) {
  const cleaned = raw
    .toLowerCase()
    .replace(/what is|calculate|solve|equals|=|\?/g, '')
    .trim();
  if (/^[0-9+\-*/().\s%^]+$/.test(cleaned) && /[0-9]/.test(cleaned) && /[+\-*/%^]/.test(cleaned)) {
    try {
      const expr = cleaned.replace(/\^/g, '**');
      const result = Function(`"use strict"; return (${expr});`)();
      if (typeof result === 'number' && Number.isFinite(result)) {
        return `**Answer:** ${cleaned} = **${result}**`;
      }
    } catch {
      return null;
    }
  }
  return null;
}

async function fetchGeneralKnowledge(rawQuery) {
  const cleaned = rawQuery
    .replace(/^(what is|what are|who is|who was|tell me about|explain|define|meaning of|about)\s+/i, '')
    .replace(/[?!.]+$/g, '')
    .trim();
  if (!cleaned || cleaned.length < 2) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2800);

  try {
    // 1. Try Wikipedia search + summary
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(
      cleaned
    )}&limit=1&namespace=0&format=json`;
    const searchRes = await fetch(searchUrl, { signal: controller.signal });
    if (searchRes.ok) {
      const searchData = await searchRes.json();
      const topTitle = searchData?.[1]?.[0];
      if (topTitle) {
        const sumUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
          topTitle
        )}`;
        const sumRes = await fetch(sumUrl, { signal: controller.signal });
        if (sumRes.ok) {
          const sumData = await sumRes.json();
          if (sumData?.extract && sumData.type !== 'disambiguation') {
            return `**${sumData.title}**\n\n${sumData.extract}`;
          }
        }
      }
    }

    // 2. Try DuckDuckGo Instant Answer
    const ddgUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(
      cleaned
    )}&format=json&no_html=1&skip_disambig=1`;
    const ddgRes = await fetch(ddgUrl, { signal: controller.signal });
    if (ddgRes.ok) {
      const ddg = await ddgRes.json();
      if (ddg?.AbstractText) {
        return `**${ddg.Heading || cleaned}**\n\n${ddg.AbstractText}`;
      }
    }
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
  return null;
}

async function buildSmartReply(prompt, user) {
  const raw = String(prompt || '').trim();
  const q = raw.toLowerCase();
  const name = user ? user.firstName || user.name : 'there';

  // 1. Pure greeting
  if (/^(hi|hello|hey|hii+|good morning|good afternoon|good evening|namaste)[!.\s]*$/i.test(raw)) {
    return `Hi ${name}! Ask me any question — programming, tech, interviews, science, general knowledge, or career advice.`;
  }

  // 2. Direct math calculations
  const mathAns = tryEvaluateMath(raw);
  if (mathAns) return mathAns;

  // 3. Programming languages with high scope / demand / which language to learn
  if (
    hasAny(q, ['language', 'lang']) &&
    hasAny(q, ['scope', 'high', 'demand', 'future', 'best', 'prefer', 'learn', 'career', 'salary', 'job', 'top', 'which', 'what'])
  ) {
    return (
      `Here are the **programming languages with the highest scope and job demand**:\n\n` +
      `1. **Python** — #1 for **AI, Machine Learning, Data Science, Automation, and Backend (FastAPI/Django)**. Easy to learn and huge global demand.\n` +
      `2. **JavaScript & TypeScript** — Essential for **Web & Full-Stack Development** (React, Next.js, Node.js, real-time apps). TypeScript is strongly preferred by startups and top tech companies.\n` +
      `3. **Java** — Very high scope in **Enterprise Software, Banking/FinTech backends (Spring Boot), Android, and Campus Placements/DSA**.\n` +
      `4. **C++** — High demand in **Systems Programming, Game Engines, Quant/HFT, Embedded Systems, and Competitive Programming**.\n` +
      `5. **Go (Golang) & Rust** — Fast-growing high-paying scope in **Cloud Infrastructure, DevOps, Microservices (Kubernetes/Docker), and High-Performance Systems**.\n` +
      `6. **SQL** — Required across almost every software, backend, and data role.\n\n` +
      `**Which should you pick?**\n` +
      `• Want **AI / Data / Fast start** -> Start with **Python**.\n` +
      `• Want **Websites / Startups / Full-Stack** -> Start with **JavaScript -> TypeScript**.\n` +
      `• Want **Campus Placements / Core Backend** -> Start with **Java or C++**.`
    );
  }

  // 4. Specific tech & domain Q&A
  if (hasAny(q, ['python']) && !hasAny(q, ['interview', 'resume'])) {
    return (
      `**Python** is widely used for AI, Data Science, Web Backends, and Scripting.\n\n` +
      `**Core Learning Path:**\n` +
      `1. Basics: Variables, loops, functions, lists, tuples, dictionaries, sets.\n` +
      `2. Intermediate: File handling, OOP (classes/inheritance), virtual environments, pip.\n` +
      `3. Specialization: **FastAPI / Django** (backend), **Pandas / NumPy / PyTorch** (AI & Data), or **DSA** for coding interviews.`
    );
  }

  if (hasAny(q, ['javascript', 'typescript', 'react', 'node', 'frontend', 'backend', 'full stack', 'fullstack', 'web dev'])) {
    return (
      `**Full-Stack Web Development Stack:**\n\n` +
      `• **Frontend**: HTML5, CSS3, **JavaScript (ES6+)** -> **React** (components, state, hooks) -> **TypeScript**\n` +
      `• **Backend**: **Node.js + Express** -> REST APIs -> **Socket.IO** (real-time) -> **PostgreSQL / MongoDB**\n` +
      `• **Deployment**: Git/GitHub, Docker, Vercel / Render / AWS.\n\n` +
      `Build 2 complete projects (with login, database, and API) rather than just watching tutorials.`
    );
  }

  if (hasAny(q, ['java', 'c++', 'dsa', 'data structure', 'algorithm', 'leetcode', 'competitive'])) {
    return (
      `**DSA & Core Engineering Roadmap:**\n\n` +
      `• Choose **C++**, **Java**, or **Python** and stay consistent.\n` +
      `• Study in order: Arrays & Strings -> Hashing -> Two Pointers & Sliding Window -> Recursion & Backtracking -> Linked Lists, Stacks & Queues -> Trees & BST -> Graphs (BFS/DFS, Dijkstra) -> Dynamic Programming.\n` +
      `• Always analyze **Time Complexity** and **Space Complexity** for every solution.`
    );
  }

  if (hasAny(q, ['ai', 'machine learning', 'ml', 'data science', 'deep learning', 'llm', 'chatgpt', 'gemini'])) {
    return (
      `**AI & Machine Learning Scope & Roadmap:**\n\n` +
      `1. **Python + Math**: Linear Algebra, Probability, Statistics.\n` +
      `2. **Data Tools**: NumPy, Pandas, Matplotlib.\n` +
      `3. **Machine Learning**: Scikit-learn (regression, trees, clustering).\n` +
      `4. **Deep Learning & GenAI**: PyTorch / TensorFlow, Transformers, Prompt Engineering, and RAG (Vector Databases + LLM APIs).`
    );
  }

  if (hasAny(q, ['cloud', 'aws', 'azure', 'gcp', 'devops', 'docker', 'kubernetes'])) {
    return (
      `**Cloud & DevOps Roadmap:**\n\n` +
      `1. **Linux & Networking**: Shell commands, SSH, DNS, HTTP, ports, firewalls.\n` +
      `2. **Containers**: **Docker** (images, containers, Dockerfile, compose).\n` +
      `3. **Cloud Provider**: Pick **AWS**, **Google Cloud**, or **Azure** (EC2/Compute, S3/Storage, IAM, RDS).\n` +
      `4. **CI/CD & Orchestration**: GitHub Actions, Terraform, **Kubernetes**.`
    );
  }

  if (hasAny(q, ['cyber', 'security', 'hacking', 'encryption', 'cryptography'])) {
    return (
      `**Cybersecurity & Encryption Overview:**\n\n` +
      `• **Core Foundations**: Computer Networks (TCP/IP, HTTP/TLS), Linux, and Python/Bash scripting.\n` +
      `• **Key Domains**: Web App Security (OWASP Top 10: XSS, SQLi, CSRF), Network Security, Cloud Security, and Cryptography (AES-GCM symmetric encryption, RSA/ECDH key exchange, SHA-256 hashing).`
    );
  }

  if (hasAny(q, ['mobile', 'android', 'ios', 'flutter', 'react native', 'app dev'])) {
    return (
      `**Mobile App Development Options:**\n\n` +
      `• **Cross-Platform (1 codebase for Android + iOS)**: **React Native** (JavaScript/TypeScript) or **Flutter** (Dart).\n` +
      `• **Native Android**: **Kotlin** + Jetpack Compose.\n` +
      `• **Native iOS**: **Swift** + SwiftUI.`
    );
  }

  if (hasAny(q, ['sql', 'database', 'mongodb', 'postgres', 'mysql', 'nosql'])) {
    return (
      `**SQL vs NoSQL Databases:**\n\n` +
      `• **SQL (PostgreSQL, MySQL)**: Structured tables, strict schemas, ACID transactions, JOINs — ideal for banking, e-commerce, and relational user data.\n` +
      `• **NoSQL (MongoDB, Redis)**: Flexible JSON-like documents or key-value store — ideal for rapid prototyping, caching, and unstructured/real-time feeds.`
    );
  }

  if (hasAny(q, ['resume', 'cv'])) {
    return (
      `**How to Write a Strong Tech Resume:**\n\n` +
      `1. Keep it to **1 page** with clean formatting.\n` +
      `2. Put **Skills**, **Experience/Internships**, and **2–3 Deployed Projects** near the top.\n` +
      `3. Write impact-driven bullets: *"Built [Project] using [Tech] to achieve [Result]."*`
    );
  }

  if (hasAny(q, ['interview', 'hr', 'placement', 'intern', 'job'])) {
    return (
      `**Interview & Internship Preparation Tips:**\n\n` +
      `• **Coding Round**: Practice 1–2 DSA problems daily and explain your thought process aloud.\n` +
      `• **Project Round**: Be ready to explain database schema, API design, authentication, and real-time trade-offs.\n` +
      `• **HR / Behavioral**: Use the **STAR method** (Situation, Task, Action, Result) to answer teamwork and problem-solving questions.`
    );
  }

  if (hasAny(q, ['my profile', 'profile summary', 'profile snapshot'])) {
    return (
      `Profile Snapshot for **${user ? user.name : 'You'}**:\n` +
      `• Role: ${user?.roleType || 'Student'} (${user?.purpose || 'Networking'})\n` +
      `• Connections: ${(user?.connections || []).length}\n` +
      `• Profile Views: ${user?.profileViews || 0}\n` +
      `• Education: ${user?.educationStatus || 'Not set'}`
    );
  }

  // 5. Try real online general knowledge lookup (Wikipedia / DuckDuckGo) for any general question!
  const webAnswer = await fetchGeneralKnowledge(raw);
  if (webAnswer) {
    return webAnswer;
  }

  // 6. Clean fallback if offline and outside built-in topics
  return (
    `Here is a helpful way to explore **"${raw}"**:\n\n` +
    `• Break your question into a specific sub-topic (for example: definition, comparison, code example, or step-by-step guide).\n` +
    `• For deep conversational AI answers across every subject offline or complex multi-step coding tasks, you can also click **Gemini API Key** at the top right of AI Mode to connect Google Gemini directly.`
  );
}

router.post('/chat', async (req, res) => {
  const { userId, message, history = [], apiKey = '' } = req.body;
  if (!message || !String(message).trim()) {
    return res.status(400).json({ error: 'Message is required.' });
  }

  const db = readDb();
  const userRaw = userId ? db.users.find((u) => u.id === userId) : null;
  const user = sanitizeUser(userRaw);

  const effectiveKey = String(apiKey || process.env.GEMINI_API_KEY || '').trim();
  if (effectiveKey) {
    try {
      const geminiReply = await callGeminiApi(effectiveKey, message, user, history);
      return res.json({
        reply: geminiReply,
        model: 'Google Gemini 2.5 Flash',
        timestamp: new Date().toISOString(),
      });
    } catch {
      // Fall back smoothly to local/knowledge engine
    }
  }

  const reply = await buildSmartReply(message, user);
  return res.json({
    reply,
    model: 'Chat With Everyone AI',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
