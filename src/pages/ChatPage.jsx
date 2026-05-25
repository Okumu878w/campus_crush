import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Flag } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import styles from './ChatPage.module.css';

const ICEBREAKERS = [
  "What's your favourite spot on campus? ☕",
  "Best meal you've had in the cafeteria? 🍽️",
  "What course do you wish you had taken? 📚",
  "What's your go-to stress reliever during exams? 😅",
  "Would you rather study in the library or outside? 📖",
];

export default function ChatPage() {
  const { matchId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [matchInfo, setMatchInfo] = useState(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showIcebreakers, setShowIcebreakers] = useState(false);
  const bottomRef = useRef(null);
  const pollRef = useRef(null);

  useEffect(() => {
    fetchMessages();
    fetchMatchInfo();
    // Poll for new messages every 5 seconds
    pollRef.current = setInterval(fetchMessages, 5000);
    return () => clearInterval(pollRef.current);
  }, [matchId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchMatchInfo = async () => {
    try {
      const { data } = await api.get('/matches');
      const match = data.matches?.find(m => m.id === matchId);
      if (match) setMatchInfo(match);
    } catch {}
  };

  const fetchMessages = async () => {
    try {
      const { data } = await api.get(`/messages/${matchId}`);
      setMessages(data.messages || []);
    } catch (err) {
      if (err.response?.status === 403) navigate('/matches');
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (content) => {
    if (!content.trim()) return;
    setSending(true);
    const optimistic = {
      id: `opt-${Date.now()}`,
      sender_id: user.id,
      content: content.trim(),
      sent_at: new Date().toISOString(),
      is_read: false,
    };
    setMessages(m => [...m, optimistic]);
    setInput('');
    setShowIcebreakers(false);
    try {
      await api.post(`/messages/${matchId}`, { content: content.trim() });
      await fetchMessages();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to send message');
      setMessages(m => m.filter(msg => msg.id !== optimistic.id));
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleReport = async () => {
    if (!matchInfo?.otherUser) return;
    try {
      await api.post(`/messages/report/${matchInfo.otherUser.id}`, {
        reason: 'inappropriate_behavior',
        description: 'Reported from chat',
      });
      toast.success('Report submitted. We will review it.');
    } catch {
      toast.error('Failed to submit report');
    }
  };

  const formatTime = (ts) => {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const groupMessages = () => {
    const groups = [];
    let currentDate = null;
    messages.forEach(msg => {
      const msgDate = new Date(msg.sent_at).toLocaleDateString();
      if (msgDate !== currentDate) {
        groups.push({ type: 'date', date: msgDate, id: `date-${msgDate}` });
        currentDate = msgDate;
      }
      groups.push({ type: 'message', ...msg });
    });
    return groups;
  };

  const otherUser = matchInfo?.otherUser;

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate('/matches')}>
          <ArrowLeft size={20} />
        </button>
        <div className={styles.headerUser}>
          <div className={styles.headerAvatar}>
            {otherUser?.name?.charAt(0).toUpperCase() || '?'}
          </div>
          <div>
            <p className={styles.headerName}>{otherUser?.name?.split(' ')[0] || 'Loading...'}</p>
            <p className={styles.headerMeta}>{otherUser?.course} • Year {otherUser?.year_of_study}</p>
          </div>
        </div>
        <button className={styles.reportBtn} onClick={handleReport} title="Report user">
          <Flag size={16} />
        </button>
      </div>

      {/* Messages */}
      <div className={styles.messages}>
        {loading ? (
          <div className={styles.loadingMsg}>
            <span style={{ fontSize: '2rem' }}>💕</span>
            <p>Loading your conversation...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className={styles.emptyMsg}>
            <div style={{ fontSize: '2.5rem' }}>👋</div>
            <p>You matched! Break the ice and say hello.</p>
            <div className={styles.icebreakerGrid}>
              {ICEBREAKERS.map(ib => (
                <button key={ib} className={styles.icebreakerBtn} onClick={() => sendMessage(ib)}>
                  {ib}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {groupMessages().map(item => {
              if (item.type === 'date') {
                return (
                  <div key={item.id} className={styles.dateDivider}>
                    <span>{item.date === new Date().toLocaleDateString() ? 'Today' : item.date}</span>
                  </div>
                );
              }
              const isMe = item.sender_id === user.id;
              return (
                <div key={item.id} className={`${styles.messageRow} ${isMe ? styles.messageRowMe : ''}`}>
                  <div className={`${styles.bubble} ${isMe ? styles.bubbleMe : styles.bubbleThem}`}>
                    <p>{item.content}</p>
                    <span className={styles.msgTime}>{formatTime(item.sent_at)}</span>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Input */}
      <div className={styles.inputArea}>
        {showIcebreakers && (
          <div className={styles.icebreakerPanel}>
            <p className={styles.icebreakerTitle}>💡 Icebreakers</p>
            {ICEBREAKERS.map(ib => (
              <button key={ib} className={styles.icebreakerOption} onClick={() => sendMessage(ib)}>
                {ib}
              </button>
            ))}
          </div>
        )}
        <div className={styles.inputRow}>
          <button
            className={styles.icebreakerToggle}
            onClick={() => setShowIcebreakers(s => !s)}
            title="Icebreakers"
          >
            💡
          </button>
          <textarea
            className={styles.input}
            placeholder="Type a message..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          <button
            className={styles.sendBtn}
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || sending}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
