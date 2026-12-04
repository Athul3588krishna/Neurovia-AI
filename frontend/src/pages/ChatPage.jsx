import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Brain, 
  Sparkles, 
  ShieldAlert, 
  User, 
  Bot
} from 'lucide-react';
import { assessmentService } from '../services/assessmentService';
import { useAuth } from '../context/AuthContext';

const SUGGESTED_PROMPTS = [
  "I am feeling overwhelmed with stress today.",
  "Enikku innu vallatha tension aanu, manassu shanthamilla.",
  "ഇന്ന് എനിക്ക് വല്ലാത്ത മാനസിക സമ്മർദ്ദം തോന്നുന്നു.",
  "Can you guide me through a 2-minute breathing exercise?"
];

const ChatPage = ({ onOpenDisclaimer }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      sender: 'bot',
      text: `Hello ${user?.name || 'there'}. I am Neurovia AI, your supportive mental wellness companion. How are you feeling today? You can share anything on your mind in a safe, confidential environment.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState('malayalam');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim() || loading) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const response = await assessmentService.sendChatMessage(query, messages, language);
      const contact = response.emergency_contact || user?.emergency_contact;
      const contactSuffix = response.risk_flag && contact?.name && contact?.phone
        ? `\n\nYour saved Emergency Contact: **${contact.name}** (${contact.relationship || 'Contact'}) — ${contact.phone}`
        : '';
      const botMsg = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: (response.reply || "I'm listening. Taking things one step at a time can help clear space in your mind.") + contactSuffix,
        riskFlag: Boolean(response.risk_flag),
        cbtDistortion: response.cbt_distortion || null,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error("Chat error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 h-[calc(100vh-6rem)] flex flex-col">
      
      {/* Header Bar */}
      <div className="glass-card p-4 border-indigo-500/20 mb-4 flex items-center justify-between shrink-0 shadow-glass-glow">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-400 p-0.5 shadow-md shadow-indigo-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Brain className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              Neurovia AI Counsellor
              <span className="text-[10px] text-emerald-400 font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                Live & Active
              </span>
            </h2>
            <p className="text-[11px] text-slate-400">Empathetic, non-judgmental wellness conversational assistant</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLanguage(prev => (prev === 'malayalam' ? 'english' : 'malayalam'))}
            className="text-xs text-cyan-300 hover:text-cyan-200 bg-cyan-500/10 border border-cyan-500/30 px-3 py-1.5 rounded-xl"
            title="Switch AI Reply Language"
          >
            {language === 'malayalam' ? 'Reply: മലയാളം' : 'Reply: English'}
          </button>
          <button
            onClick={onOpenDisclaimer}
            className="text-xs text-amber-300 hover:text-amber-200 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-xl flex items-center gap-1.5"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" /> Medical Disclaimer
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 glass-card p-4 md:p-6 border-indigo-500/20 overflow-y-auto space-y-4 mb-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold ${
              msg.sender === 'user'
                ? 'bg-indigo-600 border border-indigo-400 text-white'
                : 'bg-slate-900 border border-cyan-500/30 text-cyan-400'
            }`}>
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div className={`max-w-[80%] md:max-w-[70%] p-4 rounded-2xl text-xs md:text-sm leading-relaxed ${
              msg.sender === 'user'
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-tr-none shadow-md shadow-indigo-600/20'
                : msg.riskFlag
                ? 'bg-rose-950/70 border border-rose-500/40 text-rose-100 rounded-tl-none shadow-glass'
                : 'bg-slate-900/80 border border-white/10 text-slate-200 rounded-tl-none shadow-glass'
            }`}>
              {msg.cbtDistortion && (
                <span className="inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 mb-2">
                  Pattern Noted: {msg.cbtDistortion}
                </span>
              )}
              <p className="whitespace-pre-line">{msg.text}</p>
              <span className={`text-[10px] block mt-1.5 text-right ${
                msg.sender === 'user' ? 'text-indigo-200' : 'text-slate-500'
              }`}>
                {msg.timestamp}
              </span>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-900 border border-cyan-500/30 text-cyan-400 flex items-center justify-center">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-slate-900/80 border border-white/10 p-3.5 rounded-2xl text-xs text-slate-400 rounded-tl-none flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce delay-150" />
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce delay-300" />
              <span>Neurovia AI is formulating an empathetic response...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-2 scrollbar-none">
        {SUGGESTED_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(prompt)}
            disabled={loading}
            className="text-[11px] text-slate-300 bg-slate-900/70 border border-white/10 hover:border-indigo-500/40 hover:text-cyan-300 px-3 py-1.5 rounded-full whitespace-nowrap shrink-0 transition-colors"
          >
            <Sparkles className="w-3 h-3 text-cyan-400 inline mr-1" />
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="glass-card p-2 border-indigo-500/20 flex items-center gap-2 shrink-0 shadow-glass-glow"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Share your thoughts or feelings..."
          className="glass-input flex-1 border-none bg-transparent focus:ring-0 text-xs md:text-sm py-2 px-3"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="glass-button-primary py-2.5 px-4 rounded-xl disabled:opacity-40"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

    </div>
  );
};

export default ChatPage;
