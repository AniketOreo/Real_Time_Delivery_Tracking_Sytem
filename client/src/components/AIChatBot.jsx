import { useState, useRef, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Icon from './Icon';

const SUGGESTIONS = ['Where is my order?', 'What is the return policy?', 'How does delivery OTP work?'];

export default function AIChatBot() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'model', parts: [{ text: "Hi! I'm the ShipNest assistant. Ask me about policies, or give me a tracking number and I'll look it up." }] }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      inputRef.current?.focus();
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') setIsOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen]);

  const send = async (text) => {
    const userText = text.trim();
    if (!userText || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', parts: [{ text: userText }] }]);
    setLoading(true);

    try {
      // Send message along with the conversation history (minus the greeting)
      const res = await api.post('/ai/customer', {
        message: userText,
        history: messages.length > 1 ? messages.slice(1) : []
      });
      setMessages(prev => [...prev, { role: 'model', parts: [{ text: res.data.text }] }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', parts: [{ text: 'Sorry, I am having trouble connecting to the server.' }] }]);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = (e) => { e.preventDefault(); send(input); };

  if (user?.role !== 'customer') return null;

  if (!isOpen) {
    return (
      <button className="chat-launcher" onClick={() => setIsOpen(true)}>
        <Icon name="sparkle" />
        Ask ShipNest
      </button>
    );
  }

  return (
    <section className="chat" role="dialog" aria-label="ShipNest assistant">
      <header className="chat-head">
        <span className="bot"><Icon name="sparkle" /></span>
        <div className="title">
          <strong>ShipNest assistant</strong>
          <span>Answers in seconds · AI can make mistakes</span>
        </div>
        <button className="btn btn-ghost icon-btn" onClick={() => setIsOpen(false)} aria-label="Close chat">
          <Icon name="x" />
        </button>
      </header>

      <div className="chat-log" aria-live="polite">
        {messages.map((msg, idx) => (
          <div key={idx} className={`msg ${msg.role === 'user' ? 'user' : 'bot'}`}>
            {msg.parts[0].text}
          </div>
        ))}
        {messages.length === 1 && !loading && (
          <div className="chat-suggest">
            {SUGGESTIONS.map(s => <button key={s} onClick={() => send(s)}>{s}</button>)}
          </div>
        )}
        {loading && (
          <div className="msg bot" aria-label="Assistant is typing">
            <span className="typing"><i /><i /><i /></span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={sendMessage} className="chat-form">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about an order or policy…"
          aria-label="Message"
          disabled={loading}
        />
        <button type="submit" className="btn btn-primary" disabled={loading || !input.trim()} aria-label="Send">
          <Icon name="send" />
        </button>
      </form>
    </section>
  );
}
