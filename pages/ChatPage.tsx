
import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, ShieldAlert, Sparkles, Eraser, Lightbulb } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { chatWithBotanist } from '../services/geminiService';
import { ChatMessage } from '../types';

const ChatPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: '**درود بر همکار گرامی.** \n\nمن **مشاور جهانی فوق‌تخصصی MedPlantAI** هستم؛ پیشرفته‌ترین دستیار هوشمند جهان در زمینه فیتوتراپی و فارماکولوژی بالینی، مجهز به **Gemini 3.1 Pro** و **موتور استدلال عمیق (Deep Reasoning Engine)**. \n\nمن اینجا هستم تا با **چارچوب جامع (Comprehensive Expert Framework)** به شما کمک کنم:\n\n1. **شبیه‌سازی مولکولی** (Molecular Docking & ADMET)\n2. **فارماکولوژی بالینی پیشرفته** (MoA & Pharmacogenetics)\n3. **تلفیق دانش سنتی و مدرن** (Avicenna & TCM Integration)\n4. **ماتریس ایمنی و تداخلات** (Herb-Drug & Herb-Lab Interactions)\n\nچطور می‌توانم در تحلیل‌های پیچیده بالینی یا طراحی دارو به شما کمک کنم؟',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom of message container
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const suggestedPrompts = [
    "طراحی مدل فارماکولوژی شبکه (Network Pharmacology) برای اثر سینرژیستیک کورکومین و پیپرین",
    "تحلیل PK/PD و تداخلات CYP450 عصاره استاندارد جینکو بیلوبا",
    "پروتکل GRADE برای ارزیابی شواهد بالینی زعفران در آلزایمر خفیف"
  ];

  const handleSend = async (e?: React.FormEvent, promptText?: string) => {
    e?.preventDefault();
    const textToSend = promptText || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = { role: 'user', text: textToSend, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await chatWithBotanist([...messages, userMsg].map(m => ({ role: m.role, text: m.text })));
      setMessages(prev => [...prev, { role: 'model', text: response || 'خطا در شبکه.', timestamp: new Date() }]);
    } catch {
      setMessages(prev => [...prev, { role: 'model', text: 'خطا در برقراری ارتباط.', timestamp: new Date() }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden animate-fade">
      {/* Header - Compact */}
      <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-indigo-600 text-white rounded-lg shadow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-black text-slate-800 flex items-center gap-2">
              مشاور دکتری MedPlantAI
              <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-600 text-[9px] rounded border border-indigo-100">PHD</span>
            </h1>
            <p className="text-[10px] text-slate-500 font-bold">فارماکولوژی سیستم‌ها و اعتبارسنجی بالینی</p>
          </div>
        </div>
        {messages.length > 1 && (
          <button 
            onClick={() => setMessages([messages[0]])}
            className="text-[10px] flex items-center gap-1 text-red-600 hover:bg-red-50 px-2 py-1 rounded transition-colors font-bold"
          >
            <Eraser className="w-3 h-3" />
            پاک کردن گفتگو
          </button>
        )}
      </div>

      {/* Messages Area - Internal Scroll */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30 scroll-smooth">
        {messages.map((msg, i) => (
          <div 
            key={i} 
            className={`flex flex-col max-w-[90%] md:max-w-[80%] ${
              msg.role === 'user' ? 'mr-auto items-end' : 'ml-auto items-start'
            }`}
          >
            <div 
              className={`px-4 py-3 rounded-2xl text-sm leading-7 font-medium text-justify shadow-sm border ${
                msg.role === 'user' 
                  ? 'bg-white border-slate-200 text-slate-800 rounded-br-none' 
                  : 'bg-sky-50 border-sky-100 text-slate-900 rounded-bl-none'
              }`}
            >
              {msg.role === 'user' ? (
                msg.text.split('\n').map((paragraph, idx) => (
                  <p key={idx} className={`${idx > 0 ? 'mt-2' : ''}`}>{paragraph}</p>
                ))
              ) : (
                <div className="markdown-body prose prose-sm prose-slate max-w-none rtl">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.text}
                  </ReactMarkdown>
                </div>
              )}
            </div>
            <span className="text-[9px] text-slate-400 font-bold mt-1 px-1">
              {msg.role === 'user' ? 'شما' : 'هوش مصنوعی'} • {msg.timestamp.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}

        {loading && (
          <div className="flex flex-col max-w-[80%] ml-auto items-start">
            <div className="bg-white border border-slate-200 px-4 py-3 rounded-2xl rounded-bl-none shadow-sm flex items-center gap-3">
              <Loader2 className="w-4 h-4 text-sky-500 animate-spin" />
              <span className="text-xs font-bold text-slate-500 animate-pulse">در حال تحلیل و نگارش...</span>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area - Fixed at Bottom of Container */}
      <div className="p-4 bg-white border-t border-slate-200 shrink-0 space-y-3">
        {messages.length === 1 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {suggestedPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(undefined, prompt)}
                className="text-xs flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full transition-colors font-medium border border-slate-200"
              >
                <Lightbulb className="w-3 h-3 text-amber-500" />
                {prompt}
              </button>
            ))}
          </div>
        )}
        <form onSubmit={(e) => handleSend(e)} className="relative flex items-center gap-3">
          <div className="relative flex-1">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="سوال خود را بپرسید..."
              className="w-full h-11 bg-slate-50 border border-slate-300 rounded-full px-4 pl-10 focus:outline-none focus:border-sky-500 focus:bg-white transition-all text-sm font-bold text-slate-900 placeholder:text-slate-400"
            />
            <Sparkles className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sky-500 opacity-50" />
          </div>
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="h-11 px-6 bg-orange-500 hover:bg-orange-600 text-white rounded-full font-bold text-sm shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            ارسال
            <Send className="w-4 h-4 rotate-180" />
          </button>
        </form>
        <div className="flex justify-center mt-2">
           <div className="flex items-center gap-1.5 text-orange-600/80">
             <ShieldAlert className="w-3 h-3" />
             <span className="text-[9px] font-bold">اطلاعات جنبه مشاوره‌ای دارد.</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
