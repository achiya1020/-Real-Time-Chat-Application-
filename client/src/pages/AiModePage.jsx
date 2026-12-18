import React, { useRef, useState } from 'react';
import { Sparkles, Mic, MicOff, Send, Volume2, VolumeX, Bot, KeyRound } from 'lucide-react';
import { apiRequest } from '../utils/api';

const QUICK_PROMPTS = [
  'Which programming language should I learn first?',
  'Review my resume and skills for internships',
  'How do I prepare for Google & Qubrik technical interviews?',
  'Write a post about my latest project',
];

function renderFormattedText(text) {
  // Simple clean formatter for **bold** and line breaks
  return String(text || '')
    .split('\n')
    .map((line, lineIdx) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <div key={lineIdx} style={{ minHeight: line ? 'auto' : 8 }}>
          {parts.map((part, idx) =>
            part.startsWith('**') && part.endsWith('**') ? (
              <strong key={idx}>{part.slice(2, -2)}</strong>
            ) : (
              <React.Fragment key={idx}>{part}</React.Fragment>
            )
          )}
        </div>
      );
    });
}

export default function AiModePage({ currentUser }) {
  const [messages, setMessages] = useState([
    {
      id: 'ai-welcome',
      role: 'assistant',
      text: `Hello **${currentUser.name}**! I'm **Chat With Everyone AI** — your Gemini-style assistant.\n\nAsk me anything about programming languages, coding, internships, resumes, or switch on **AI Voice Mode** to talk hands-free!`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakReplies, setSpeakReplies] = useState(true);
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [geminiKey, setGeminiKey] = useState(() => localStorage.getItem('cwe_gemini_key') || '');
  const recognitionRef = useRef(null);

  function speakText(text) {
    if (!speakReplies || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const clean = text.replace(/[*#>`]/g, '');
    const utter = new SpeechSynthesisUtterance(clean);
    utter.rate = 1.03;
    window.speechSynthesis.speak(utter);
  }

  async function sendPrompt(promptText) {
    const q = promptText.trim();
    if (!q || loading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const data = await apiRequest('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          userId: currentUser.id,
          message: q,
          history: messages.slice(-6),
          apiKey: geminiKey,
        }),
      });
      const aiMsg = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
      };
      setMessages((prev) => [...prev, aiMsg]);
      if (voiceMode || speakReplies) {
        speakText(data.reply);
      }
    } finally {
      setLoading(false);
    }
  }

  function toggleVoiceListen() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setMessages((prev) => [
        ...prev,
        {
          id: `sys-${Date.now()}`,
          role: 'assistant',
          text: 'Your browser does not support microphone speech recognition. You can still type below and AI Voice Mode will speak replies aloud!',
        },
      ]);
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setListening(false);
      sendPrompt(transcript);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  }

  return (
    <div
      className="card"
      style={{
        padding: 0,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100vh - 125px)',
        minHeight: 540,
      }}
    >
      {/* Gemini-inspired Header */}
      <div
        style={{
          padding: '16px 20px',
          background: 'linear-gradient(135deg, #1e1b4b, #4338ca, #7c3aed)',
          color: '#fff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: 'rgba(255,255,255,0.16)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Sparkles size={20} color="#38bdf8" />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 17 }}>Chat With Everyone AI Mode</h2>
            <div style={{ fontSize: 12, color: '#e0e7ff' }}>
              {geminiKey ? 'Connected to Google Gemini API' : 'Gemini-style Career, Coding & Voice Copilot'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            className="btn btn-sm"
            style={{
              background: geminiKey ? '#0ea5e9' : 'rgba(255,255,255,0.18)',
              color: '#fff',
            }}
            onClick={() => setShowKeyBox((s) => !s)}
            title="Optional: Add Gemini API Key"
          >
            <KeyRound size={14} /> {geminiKey ? 'Gemini Key Set' : 'Gemini API Key'}
          </button>

          <button
            className="btn btn-sm"
            style={{
              background: voiceMode ? '#10b981' : 'rgba(255,255,255,0.18)',
              color: '#fff',
            }}
            onClick={() => setVoiceMode((v) => !v)}
          >
            <Mic size={14} /> {voiceMode ? 'AI Voice Mode: ON' : 'AI Voice Mode'}
          </button>

          <button
            className="btn btn-sm"
            style={{ background: 'rgba(255,255,255,0.18)', color: '#fff' }}
            onClick={() => {
              if (speakReplies) window.speechSynthesis?.cancel();
              setSpeakReplies((s) => !s);
            }}
            title="Toggle Spoken Replies"
          >
            {speakReplies ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>
        </div>
      </div>

      {/* Optional Gemini API Key Drawer */}
      {showKeyBox && (
        <div
          style={{
            padding: '10px 18px',
            background: '#eff6ff',
            borderBottom: '1px solid #bfdbfe',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 600, color: '#1e3a8a' }}>
            Optional Gemini API Key:
          </span>
          <input
            type="password"
            className="input"
            style={{ flex: 1, minWidth: 200, padding: '6px 10px', fontSize: 12 }}
            placeholder="Paste Google Gemini API key (AIza...) or leave blank for built-in AI"
            value={geminiKey}
            onChange={(e) => {
              setGeminiKey(e.target.value);
              localStorage.setItem('cwe_gemini_key', e.target.value);
            }}
          />
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setShowKeyBox(false)}
          >
            Save & Close
          </button>
        </div>
      )}

      {/* Voice Mode Interactive Strip */}
      {voiceMode && (
        <div
          style={{
            padding: '12px 20px',
            background: 'linear-gradient(90deg, #312e81, #4c1d95)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {listening ? (
              <div className="voice-bars">
                <span className="voice-bar" />
                <span className="voice-bar" />
                <span className="voice-bar" />
                <span className="voice-bar" />
                <span className="voice-bar" />
              </div>
            ) : (
              <Bot size={20} color="#38bdf8" />
            )}
            <span style={{ fontSize: 13 }}>
              {listening
                ? 'Listening... Speak your question now!'
                : 'Tap "Speak Now" to talk with AI Voice Mode.'}
            </span>
          </div>

          <button
            className="btn btn-sm"
            style={{ background: listening ? '#ef4444' : '#38bdf8', color: '#0f172a' }}
            onClick={toggleVoiceListen}
          >
            {listening ? <MicOff size={14} /> : <Mic size={14} />}
            {listening ? 'Stop' : 'Speak Now'}
          </button>
        </div>
      )}

      {/* Quick Prompts */}
      <div
        style={{
          padding: '10px 18px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--surface-alt)',
          display: 'flex',
          gap: 8,
          overflowX: 'auto',
        }}
      >
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp}
            className="btn btn-secondary btn-sm"
            style={{ whiteSpace: 'nowrap', fontSize: 11.5 }}
            onClick={() => sendPrompt(qp)}
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 18,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {messages.map((m) => (
          <div
            key={m.id}
            style={{
              alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '82%',
              padding: '12px 15px',
              borderRadius: 14,
              background: m.role === 'user' ? 'linear-gradient(135deg, #2563eb, #4f46e5)' : '#f1f5f9',
              color: m.role === 'user' ? '#fff' : 'var(--text)',
              fontSize: 13.5,
              lineHeight: 1.55,
            }}
          >
            {renderFormattedText(m.text)}
          </div>
        ))}
        {loading && (
          <div style={{ fontSize: 12.5, color: 'var(--text-soft)' }}>AI is thinking...</div>
        )}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
        style={{
          padding: 14,
          borderTop: '1px solid var(--border)',
          display: 'flex',
          gap: 8,
        }}
      >
        <input
          className="input"
          placeholder="Ask Chat With Everyone AI anything..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          <Send size={15} /> Send
        </button>
      </form>
    </div>
  );
}
