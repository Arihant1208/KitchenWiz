import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { ChatMessage, Ingredient } from '../types';
import { chatWithChef } from '../services/geminiService';

interface AssistantProps {
  inventory: Ingredient[];
}

export const Assistant: React.FC<AssistantProps> = ({ inventory }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'model',
      text: "Hello! I'm your AI Chef. I know what's in your pantry. Ask me for recipes or cooking tips!",
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const responseText = await chatWithChef(history, userMsg.text, inventory);

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText || "I'm thinking...",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-500 relative">
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 pb-32">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex gap-3 animate-in fade-in slide-in-from-bottom-4 duration-300 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-slate-900' : 'bg-emerald-500'}`}>
              {msg.role === 'user' ? <User size={18} className="text-white" /> : <Bot size={20} className="text-white" />}
            </div>
            
            <div className={`max-w-[80%] rounded-[1.5rem] px-5 py-3.5 text-sm leading-relaxed shadow-sm ${
              msg.role === 'user' 
                ? 'bg-slate-900 text-white rounded-tr-md' 
                : 'bg-white text-slate-800 rounded-tl-md border border-slate-100'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        
        {loading && (
          <div className="flex gap-3 animate-pulse">
             <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center shadow-sm">
                <Sparkles size={18} className="text-white" />
             </div>
             <div className="bg-white border border-slate-100 rounded-[1.5rem] rounded-tl-md px-5 py-4 flex gap-1.5 items-center shadow-sm">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce delay-100"></span>
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce delay-200"></span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white/80 backdrop-blur-xl border-t border-slate-100 absolute bottom-0 left-0 right-0 z-20">
        <form onSubmit={handleSend} className="flex gap-2 relative items-end">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask Chef..."
            rows={1}
            className="flex-1 bg-slate-100 border-none rounded-[1.5rem] px-5 py-4 focus:ring-2 focus:ring-emerald-500/50 focus:bg-white transition-all resize-none max-h-32 text-sm font-medium text-slate-800 placeholder:text-slate-400"
            style={{ minHeight: '56px' }}
          />
          <button 
            type="submit" 
            disabled={!input.trim() || loading}
            className="w-14 h-14 flex items-center justify-center bg-emerald-600 text-white rounded-full disabled:opacity-50 disabled:scale-95 hover:bg-emerald-700 active:scale-90 transition-all shadow-lg shadow-emerald-200/50"
          >
            <Send size={22} className={loading ? "opacity-0" : "opacity-100 ml-0.5"} />
          </button>
        </form>
      </div>
    </div>
  );
};