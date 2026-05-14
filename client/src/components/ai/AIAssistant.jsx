import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Sparkles, Bot } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import api from '../../lib/api';
import useUIStore from '../../store/uiStore';
import './AIAssistant.css';

export default function AIAssistant() {
  const { toggleAIAssistant } = useUIStore();
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! I'm Vynix, your AI travel assistant ✦ Ask me anything about destinations, stays, travel tips, or finding your perfect trip!" }
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMsg = useMutation({
    mutationFn: (message) => api.post('/ai/assistant', { message, conversationHistory: messages.slice(-10) }).then(r => r.data.data),
    onMutate: (message) => {
      setMessages(prev => [...prev, { role: 'user', content: message }]);
      setInput('');
    },
    onSuccess: (data) => {
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    },
    onError: () => {
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I'm having trouble connecting. Please try again! 🌐" }]);
    },
  });

  const handleSend = () => {
    if (!input.trim() || sendMsg.isPending) return;
    sendMsg.mutate(input.trim());
  };

  const QUICK = ['Find me a beachfront villa', 'Best time to visit Bali', 'Luxury stays under $200', 'Workation-friendly spots'];

  return (
    <motion.div
      className="ai-assistant"
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
    >
      <div className="ai-header">
        <div className="ai-header-info">
          <div className="ai-avatar"><Bot size={20} /></div>
          <div>
            <p className="ai-name">Vynix ✦</p>
            <p className="ai-status">AI Travel Assistant · Online</p>
          </div>
        </div>
        <button className="btn btn-icon btn-ghost" onClick={toggleAIAssistant}><X size={18} /></button>
      </div>

      <div className="ai-messages">
        {messages.map((m, i) => (
          <motion.div
            key={i}
            className={`ai-message ${m.role}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {m.role === 'assistant' && <div className="ai-msg-avatar"><Sparkles size={14} /></div>}
            <div className="ai-msg-bubble">{m.content}</div>
          </motion.div>
        ))}
        {sendMsg.isPending && (
          <div className="ai-message assistant">
            <div className="ai-msg-avatar"><Sparkles size={14} /></div>
            <div className="ai-msg-bubble ai-typing">
              <span /><span /><span />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {messages.length === 1 && (
        <div className="ai-quick-replies">
          {QUICK.map(q => (
            <button key={q} className="chip ai-quick" onClick={() => { setInput(q); sendMsg.mutate(q); }}>{q}</button>
          ))}
        </div>
      )}

      <div className="ai-input-row">
        <input
          className="ai-input"
          placeholder="Ask Vynix anything..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
        />
        <motion.button className="ai-send-btn" onClick={handleSend} disabled={!input.trim() || sendMsg.isPending} whileTap={{ scale: 0.9 }}>
          <Send size={16} />
        </motion.button>
      </div>
    </motion.div>
  );
}
