import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import styles from './MatchesPage.module.css';

export default function MatchesPage() {
  const { isSubscribed } = useAuth();
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isSubscribed) fetchMatches();
    else setLoading(false);
  }, [isSubscribed]);

  const fetchMatches = async () => {
    try {
      const { data } = await api.get('/matches');
      setMatches(data.matches || []);
    } catch { toast.error('Failed to load matches'); }
    finally { setLoading(false); }
  };

  const getAge = (dob) => {
    if (!dob) return '';
    return Math.floor((Date.now() - new Date(dob).getTime()) / (1000 * 60 * 60 * 24 * 365));
  };

  const formatTime = (ts) => {
    if (!ts) return '';
    const d = new Date(ts);
    const now = new Date();
    const diff = (now - d) / 1000;
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return d.toLocaleDateString();
  };

  if (!isSubscribed) {
    return (
      <div className={styles.page}>
        <div className={styles.gate}>
          <div style={{ fontSize: '3rem' }}>💕</div>
          <h2>Subscribe to See Matches</h2>
          <p>Your campus crush could be waiting for you!</p>
          <button className="btn btn-primary" onClick={() => navigate('/subscribe')}>
            Subscribe — KES 20/week
          </button>
        </div>
      </div>
    );
  }

  if (loading) return (
    <div className={styles.page}>
      <div className={styles.loading}>
        <span style={{ fontSize: '2rem', animation: 'pulse-heart 1s infinite' }}>💕</span>
        <p>Loading your matches...</p>
      </div>
    </div>
  );

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Matches <Heart size={22} fill="var(--rose)" color="var(--rose)" /></h1>
        <span className={styles.count}>{matches.length} total</span>
      </div>

      {matches.length === 0 ? (
        <div className={styles.empty}>
          <div style={{ fontSize: '3rem' }}>🌸</div>
          <h3>No matches yet</h3>
          <p>Start swiping to find your campus crush!</p>
          <button className="btn btn-primary" onClick={() => navigate('/discover')}>
            Discover People
          </button>
        </div>
      ) : (
        <div className={styles.matchList}>
          {matches.map(match => {
            const other = match.otherUser;
            const profile = match.profile;
            const hasUnread = match.lastMessage && !match.lastMessage.is_read && match.lastMessage.sender_id !== match.user1?.id;

            return (
              <div key={match.id} className={styles.matchCard} onClick={() => navigate(`/chat/${match.id}`)}>
                <div className={styles.matchAvatar} style={{
                  background: `linear-gradient(135deg, ${stringToColor(other?.id)}, #ffd6de)`
                }}>
                  {profile?.photos?.[0]
                    ? <img src={profile.photos[0]} alt={other?.name} />
                    : <span>{other?.gender === 'female' ? '👩‍🎓' : '👨‍🎓'}</span>
                  }
                  {hasUnread && <div className={styles.unreadDot} />}
                </div>

                <div className={styles.matchContent}>
                  <div className={styles.matchTop}>
                    <div>
                      <h3 className={styles.matchName}>{other?.name?.split(' ')[0]}</h3>
                      <p className={styles.matchMeta}>{other?.course} • Year {other?.year_of_study}</p>
                    </div>
                    <span className={styles.matchTime}>{formatTime(match.lastMessage?.sent_at || match.matched_at)}</span>
                  </div>
                  <p className={styles.matchPreview}>
                    {match.lastMessage?.content || '💕 You matched! Say hello...'}
                  </p>
                </div>

                <MessageCircle size={18} className={styles.chatIcon} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function stringToColor(str = '') {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  const colors = ['#ffd6de', '#d6e8ff', '#d6ffd6', '#fff0d6', '#e8d6ff'];
  return colors[Math.abs(hash) % colors.length];
}
