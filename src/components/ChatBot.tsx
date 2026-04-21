import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, Minus, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { getChatResponse } from '../services/geminiService';
import { cn } from '../lib/utils';

interface Message {
  role: 'user' | 'model';
  text: string;
}

export const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Hello! I am the Jordan Cooper LLC assistant. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      const response = await getChatResponse(userMessage, history);
      setMessages(prev => [...prev, { role: 'model', text: response || 'I apologize, I am having trouble connecting right now.' }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { role: 'model', text: 'Sorry, I encountered an error. Please try again later.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="bg-white rounded-2xl shadow-2xl border border-blue-100 w-[350px] sm:w-[400px] h-[500px] flex flex-col overflow-hidden mb-4"
          >
            {/* Header */}
            <div className="bg-luxury-navy p-5 text-white flex items-center justify-between border-b border-luxury-gold/20">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-luxury-gold flex items-center justify-center text-luxury-navy">
                  <Bot size={18} />
                </div>
                <div className="flex flex-col">
                  <span className="font-serif text-lg leading-none">JC Assistant</span>
                  <span className="text-[8px] font-sans uppercase tracking-[0.2em] text-luxury-gold">Concierge Service</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setIsOpen(false)} className="hover:text-luxury-gold transition-colors p-1">
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-luxury-stone/30">
              {messages.map((m, i) => (
                <div key={i} className={cn("flex", m.role === 'user' ? "justify-end" : "justify-start")}>
                  <div className={cn(
                    "max-w-[85%] p-4 text-sm font-sans leading-relaxed shadow-sm",
                    m.role === 'user' 
                      ? "bg-luxury-navy text-white rounded-sm" 
                      : "bg-white text-luxury-charcoal border border-luxury-stone rounded-sm"
                  )}>
                    <Markdown>{m.text}</Markdown>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white p-4 rounded-sm border border-luxury-stone shadow-sm">
                    <div className="flex gap-2">
                      <div className="w-1.5 h-1.5 bg-luxury-gold rounded-full animate-pulse" />
                      <div className="w-1.5 h-1.5 bg-luxury-gold rounded-full animate-pulse [animation-delay:0.2s]" />
                      <div className="w-1.5 h-1.5 bg-luxury-gold rounded-full animate-pulse [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-6 bg-white border-t border-luxury-stone">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="How may I assist you?"
                  className="flex-1 bg-luxury-stone/50 border-none px-4 py-3 text-xs font-sans focus:ring-1 focus:ring-luxury-gold outline-none placeholder:text-luxury-charcoal/30"
                />
                <button
                  onClick={handleSend}
                  disabled={isLoading}
                  className="bg-luxury-navy text-white p-3 hover:bg-luxury-gold hover:text-luxury-navy transition-all disabled:opacity-50"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-luxury-navy text-luxury-gold p-5 shadow-2xl hover:bg-luxury-gold hover:text-luxury-navy transition-all duration-500 flex items-center justify-center border border-luxury-gold/30"
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </button>
    </div>
  );
};
