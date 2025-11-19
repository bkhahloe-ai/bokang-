import React, { useState, useRef, useEffect } from 'react';
import { useUser } from '../contexts/UserContext';
import { generateTutorResponse } from '../services/geminiService';
import { Message } from '../types';

const AITutor: React.FC = () => {
  const { selectedGrade } = useUser();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: `Hello! I'm your AI Tutor for ${selectedGrade}. Ask me any question about your subjects!`, timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages, isOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: Message = { role: 'user', text: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    // Keep only last few messages for context to save tokens/cost
    const historyContext = messages.slice(-5).map(m => ({ role: m.role, text: m.text }));
    
    const responseText = await generateTutorResponse("General Subjects", selectedGrade, input, historyContext);
    
    const botMsg: Message = { role: 'model', text: responseText, timestamp: Date.now() };
    setMessages(prev => [...prev, botMsg]);
    setLoading(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <div className="bg-white w-80 sm:w-96 h-[500px] rounded-2xl shadow-2xl border border-slate-200 mb-4 flex flex-col overflow-hidden animate-fade-in-up">
          <div className="bg-brand-900 p-4 flex justify-between items-center text-white">
            <div className="flex items-center gap-2">
                <div className="h-8 w-8 bg-brand-accent rounded-full flex items-center justify-center">
                    <i className="fa-solid fa-robot text-sm"></i>
                </div>
                <div>
                    <h3 className="font-bold text-sm">AI Personal Tutor</h3>
                    <span className="text-xs text-slate-300 block flex items-center gap-1">
                        <span className="w-2 h-2 bg-green-400 rounded-full"></span> Online
                    </span>
                </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white">
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div 
                  className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-brand-accent text-white rounded-tr-none' 
                      : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
               <div className="flex justify-start">
                  <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-slate-200 shadow-sm">
                     <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                     </div>
                  </div>
               </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-100">
            <div className="relative">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about math, science..."
                    className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent focus:bg-white transition-all"
                />
                <button 
                    type="submit"
                    disabled={!input.trim() || loading}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 bg-brand-900 text-white rounded-full flex items-center justify-center hover:bg-brand-800 disabled:opacity-50 disabled:hover:bg-brand-900 transition-colors"
                >
                    <i className="fa-solid fa-paper-plane text-xs"></i>
                </button>
            </div>
          </form>
        </div>
      )}

      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`${isOpen ? 'bg-slate-700 rotate-90' : 'bg-brand-gold hover:scale-110'} text-brand-900 h-14 w-14 rounded-full shadow-xl flex items-center justify-center text-2xl transition-all duration-300`}
      >
        {isOpen ? <i className="fa-solid fa-xmark text-white"></i> : <i className="fa-solid fa-comment-dots"></i>}
      </button>
    </div>
  );
};

export default AITutor;