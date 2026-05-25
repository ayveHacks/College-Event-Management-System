'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/auth';
import { chatAPI } from '@/lib/api';
import { MdClose, MdSend, MdHelpOutline } from 'react-icons/md';

// ── Ayve Cartoon SVG Face — always BLUE ──────────────────────────────────────
function AyveFace({ size = 36, blinking = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Head */}
      <circle cx="40" cy="40" r="38" fill="#2563eb"/>
      <circle cx="40" cy="40" r="38" fill="url(#ayveHead)"/>
      {/* Antenna */}
      <line x1="40" y1="3" x2="40" y2="15" stroke="#93c5fd" strokeWidth="2.5" strokeLinecap="round"/>
      <circle cx="40" cy="2.5" r="4" fill="#fbbf24"/>
      <circle cx="40" cy="2.5" r="2" fill="white"/>
      {/* Ear bumps */}
      <ellipse cx="4.5" cy="40" rx="4.5" ry="8" fill="#1d4ed8"/>
      <ellipse cx="75.5" cy="40" rx="4.5" ry="8" fill="#1d4ed8"/>
      {/* Face plate */}
      <rect x="13" y="22" width="54" height="43" rx="15" fill="white" fillOpacity="0.1"/>
      {/* Left Eye white */}
      <ellipse cx="27" cy="38" rx="8.5" ry={blinking ? 1.5 : 9.5} fill="white"/>
      {!blinking && (
        <>
          <ellipse cx="27" cy="39" rx="6" ry="6.5" fill="#1e40af"/>
          <ellipse cx="27" cy="39" rx="3.2" ry="3.5" fill="#0f172a"/>
          <ellipse cx="29.2" cy="36.5" rx="2" ry="2" fill="white"/>
          <ellipse cx="25.5" cy="40.5" rx="1" ry="1" fill="white" fillOpacity="0.5"/>
        </>
      )}
      {/* Right Eye white */}
      <ellipse cx="53" cy="38" rx="8.5" ry={blinking ? 1.5 : 9.5} fill="white"/>
      {!blinking && (
        <>
          <ellipse cx="53" cy="39" rx="6" ry="6.5" fill="#1e40af"/>
          <ellipse cx="53" cy="39" rx="3.2" ry="3.5" fill="#0f172a"/>
          <ellipse cx="55.2" cy="36.5" rx="2" ry="2" fill="white"/>
          <ellipse cx="51.5" cy="40.5" rx="1" ry="1" fill="white" fillOpacity="0.5"/>
        </>
      )}
      {/* Blush cheeks */}
      <ellipse cx="17" cy="53" rx="6" ry="4" fill="#f9a8d4" fillOpacity="0.45"/>
      <ellipse cx="63" cy="53" rx="6" ry="4" fill="#f9a8d4" fillOpacity="0.45"/>
      {/* Smile */}
      <path d="M28 57 Q40 68 52 57" stroke="white" strokeWidth="3" strokeLinecap="round" fill="none"/>
      <circle cx="27" cy="55" r="1.5" fill="white" fillOpacity="0.45"/>
      <circle cx="53" cy="55" r="1.5" fill="white" fillOpacity="0.45"/>
      <defs>
        <radialGradient id="ayveHead" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#60a5fa"/>
          <stop offset="55%" stopColor="#2563eb"/>
          <stop offset="100%" stopColor="#1e3a8a"/>
        </radialGradient>
      </defs>
    </svg>
  );
}

// Markdown renderer
function BotMessage({ text }) {
  const html = text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n\n/g, '</p><p class="mt-2">')
    .replace(/\n/g, '<br/>');
  return (
    <div
      className="text-sm text-slate-200 leading-relaxed"
      dangerouslySetInnerHTML={{ __html: `<p>${html}</p>` }}
    />
  );
}

const roleStyles = {
  Admin:    { btn: 'from-blue-600 to-indigo-700',   dot: 'bg-blue-400',    ring: 'ring-blue-500/50',    label: 'Admin Assistant' },
  Student:  { btn: 'from-emerald-600 to-teal-700',  dot: 'bg-emerald-400', ring: 'ring-emerald-500/50', label: 'Student Assistant' },
  Organizer:{ btn: 'from-orange-600 to-rose-700',   dot: 'bg-orange-400',  ring: 'ring-orange-500/50',  label: 'Organizer Assistant' },
};

const QUICK_HINTS = {
  Student:   [
    'Show upcoming events',
    'My registrations',
    'My certificates',
    'How to register?',
    'Payment methods',
    'Show all venues',
  ],
  Organizer: [
    'Free venues today',
    'My event registrations',
    'My events',
    'All venues',
    'How to create an event?',
    'Sponsor information',
  ],
  Admin: [
    'How many students?',
    'Total revenue',
    'Pending registrations',
    'How many events?',
    'System overview',
    'Average rating',
  ],
};

export default function AyveChatbot() {
  const { user } = useAuth();
  const [open, setOpen]             = useState(false);
  const [messages, setMessages]     = useState([]);
  const [input, setInput]           = useState('');
  const [loading, setLoading]       = useState(false);
  const [showHints, setShowHints]   = useState(true);
  const [blinking, setBlinking]     = useState(false);
  const messagesEndRef              = useRef(null);
  const inputRef                    = useRef(null);

  const style = roleStyles[user?.role] || roleStyles.Admin;
  const hints = QUICK_HINTS[user?.role] || QUICK_HINTS.Admin;

  // Blink every ~4 s
  useEffect(() => {
    const id = setInterval(() => {
      setBlinking(true);
      setTimeout(() => setBlinking(false), 180);
    }, 4000);
    return () => clearInterval(id);
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Greeting when chat first opened
  useEffect(() => {
    if (!open) return;
    if (messages.length === 0) {
      setMessages([{
        from: 'bot',
        text: `Hi **${user?.name?.split(' ')[0] || 'there'}**! 👋\n\nI'm **Ayve**, your smart campus assistant. I can answer questions about events, venues, registrations and more.\n\nTry one of the quick questions below!`,
        id: Date.now(),
      }]);
    }
    setTimeout(() => inputRef.current?.focus(), 200);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Core send function ──────────────────────────────────────────
  const send = useCallback(async (textArg) => {
    const msg = (textArg ?? input).trim();
    if (!msg || loading) return;

    setInput('');
    setShowHints(false);
    setMessages(prev => [...prev, { from: 'user', text: msg, id: Date.now() }]);
    setLoading(true);

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      if (!token) {
        setMessages(prev => [...prev, { from: 'bot', text: 'Please log in to chat with Ayve. 🔐', id: Date.now() }]);
        setLoading(false);
        return;
      }

      const res = await chatAPI.send(msg);
      setMessages(prev => [...prev, { from: 'bot', text: res.data.reply || 'No response.', id: Date.now() }]);
    } catch (err) {
      console.error('Ayve send error:', err);
      setMessages(prev => [...prev, {
        from: 'bot',
        text: `Sorry, I couldn't reach the server right now. Make sure the backend is running. 🔄\n\n*Error: ${err.message}*`,
        id: Date.now(),
      }]);
    } finally {
      setLoading(false);
    }
  }, [input, loading]);

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  if (!user) return null;

  return (
    <>
      {/* ── Floating launcher ───────────────────────────────────────── */}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col items-end gap-2">
        {!open && (
          <div className="flex items-center gap-2 bg-slate-800/95 backdrop-blur border border-slate-600/70 rounded-full px-3.5 py-1.5 text-xs text-slate-300 shadow-xl animate-fade-in">
            <span className={`w-1.5 h-1.5 rounded-full ${style.dot} animate-pulse`}/>
            Ask Ayve anything
          </div>
        )}
        <button
          onClick={() => setOpen(o => !o)}
          className={`relative w-16 h-16 rounded-2xl bg-gradient-to-br ${style.btn} flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 ring-4 ${open ? style.ring : 'ring-transparent'} ring-offset-2 ring-offset-slate-950`}
          title={open ? 'Close Ayve' : 'Open Ayve'}
          aria-label={open ? 'Close Ayve chatbot' : 'Open Ayve chatbot'}
        >
          {open
            ? <MdClose className="text-white text-2xl"/>
            : <>
                <AyveFace size={44} blinking={blinking}/>
                <span className={`absolute top-1 right-1 w-3 h-3 ${style.dot} rounded-full border-2 border-slate-950 animate-pulse`}/>
              </>
          }
        </button>
      </div>

      {/* ── Chat window ─────────────────────────────────────────────── */}
      {open && (
        <div
          className="fixed bottom-28 right-6 z-[9999] w-[360px] flex flex-col rounded-2xl overflow-hidden shadow-2xl border border-slate-700/60 animate-fade-in"
          style={{ maxHeight: '560px', background: 'rgba(8,12,24,0.97)', backdropFilter: 'blur(24px)' }}
        >
          {/* Header */}
          <div className={`px-4 py-3 bg-gradient-to-r ${style.btn} flex items-center gap-3 flex-shrink-0`}>
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0">
              <AyveFace size={42} blinking={blinking}/>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-bold text-base leading-tight">Ayve</p>
              <p className="text-white/70 text-xs">{style.label}</p>
            </div>
            <div className="flex items-center gap-1.5 bg-black/25 rounded-full px-2.5 py-1 flex-shrink-0">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"/>
              <span className="text-white/80 text-xs font-medium">Online</span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ minHeight: '200px', maxHeight: '310px' }}>
            {messages.map((m) => (
              <div key={m.id} className={`flex gap-2 ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.from === 'bot' && (
                  <div className="flex-shrink-0 self-end mb-0.5">
                    <AyveFace size={24} blinking={false}/>
                  </div>
                )}
                <div
                  className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm ${
                    m.from === 'user'
                      ? `bg-gradient-to-br ${style.btn} text-white rounded-br-sm shadow-md`
                      : 'bg-slate-800/90 border border-slate-700/50 rounded-bl-sm text-slate-200'
                  }`}
                >
                  {m.from === 'bot' ? <BotMessage text={m.text}/> : m.text}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div className="flex gap-2 justify-start">
                <div className="flex-shrink-0 self-end mb-0.5">
                  <AyveFace size={24} blinking={false}/>
                </div>
                <div className="bg-slate-800/90 border border-slate-700/50 px-4 py-3 rounded-2xl rounded-bl-sm">
                  <div className="flex gap-1 items-center">
                    {[0, 120, 240].map(d => (
                      <span
                        key={d}
                        className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                        style={{ animationDelay: `${d}ms` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef}/>
          </div>

          {/* Quick hints */}
          {showHints && (
            <div className="px-4 pb-2 flex-shrink-0 border-t border-slate-800/60 pt-2">
              <p className="text-xs text-slate-500 mb-2 flex items-center gap-1">
                <MdHelpOutline/> Quick questions:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {hints.map(h => (
                  <button
                    key={h}
                    onClick={() => send(h)}
                    className="text-xs px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-500 rounded-lg text-slate-300 hover:text-white transition-all"
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-3 border-t border-slate-800/80 flex gap-2 flex-shrink-0 bg-black/30">
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask Ayve anything..."
              className="flex-1 bg-slate-800/70 border border-slate-700/60 rounded-xl px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button
              onClick={() => send()}
              disabled={!input.trim() || loading}
              className={`w-9 h-9 flex-shrink-0 rounded-xl bg-gradient-to-br ${style.btn} flex items-center justify-center text-white shadow-md disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95 transition-all`}
              aria-label="Send"
            >
              <MdSend className="text-base"/>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
