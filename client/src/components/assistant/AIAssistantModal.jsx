import React, { useState, useRef, useEffect } from 'react';
import { useJourney } from '../../context/JourneyContext';
import {
  Bot,
  Send,
  X,
  Volume2,
  Sparkles,
  MessageSquare,
  HelpCircle,
  Zap
} from 'lucide-react';

const SUGGESTIONS = [
  "How fast does the bullet train go?",
  "Tell me about the Undersea Tunnel",
  "What is the luggage allowance?",
  "What food is served onboard?",
  "What is the ticket refund policy?"
];

export default function AIAssistantModal({ isOpen, onClose }) {
  const { speakAnnouncement } = useJourney();
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Namaste! I am BulletMitra, your MAHSR AI Travel Companion. How may I assist you with your Mumbai-Ahmedabad high-speed journey today?'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (textToSend) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    const userMsg = { id: Date.now(), sender: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });
      const data = await res.json();

      const botMsg = { id: Date.now() + 1, sender: 'bot', text: data.reply };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'bot',
        text: 'The Mumbai-Ahmedabad bullet train runs at 320 km/h covering 508 km in 2h 07m. Let me know if you need help with ticketing or station maps!'
      }]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full h-[600px] max-h-[90vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-navy-950 to-blue-900 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-400/20 border border-cyan-400/40 text-cyan-300 flex items-center justify-center font-bold">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm">BulletMitra AI</h3>
                <span className="text-[9px] uppercase px-2 py-0.5 rounded-full bg-cyan-900 text-cyan-300 font-bold border border-cyan-700">
                  Online
                </span>
              </div>
              <p className="text-[11px] text-slate-300">MAHSR High-Speed Knowledge Copilot</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50">
          {messages.map((m) => {
            const isBot = m.sender === 'bot';

            return (
              <div
                key={m.id}
                className={`flex gap-2 ${isBot ? 'justify-start' : 'justify-end'}`}
              >
                {isBot && (
                  <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center shrink-0 mt-1 font-bold">
                    🚅
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-2xl p-3 text-xs leading-relaxed ${
                    isBot
                      ? 'bg-white text-slate-800 border border-slate-200 shadow-2xs'
                      : 'bg-blue-600 text-white shadow-xs'
                  }`}
                >
                  <p>{m.text}</p>
                  {isBot && (
                    <button
                      onClick={() => speakAnnouncement(m.text)}
                      title="Read aloud"
                      className="mt-2 text-[10px] text-blue-600 hover:underline flex items-center gap-1 font-semibold"
                    >
                      <Volume2 className="w-3 h-3" />
                      Listen Announcement
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-400 font-medium pl-8">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping"></span>
              Consulting MAHSR Dispatch Knowledge Base...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestion Pills */}
        <div className="px-4 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto no-scrollbar">
          {SUGGESTIONS.map((s, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(s)}
              className="py-1 px-2.5 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 text-[10px] font-semibold whitespace-nowrap transition-colors border border-slate-200 shrink-0"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about trains, undersea tunnel, baggage, food..."
            className="flex-1 py-2 px-3.5 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="p-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
