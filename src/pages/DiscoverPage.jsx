import { useState, useEffect } from 'react';
import { Heart, X, Star, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import styles from './DiscoverPage.module.css';

export default function DiscoverPage() {
  const { isSubscribed } = useAuth();
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [swiping, setSwiping] = useState(null); // 'like' | 'pass' | 'super'
  const [matchModal, setMatchModal] = useState(null);

  useEffect(() => {
    if (isSubscribed) fetchProfiles();
    else setLoading(false);
  }, [isSubscribed]);

  const fetchProfiles = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/profiles/browse');
      setProfiles(data.profiles || []);
      setCurrentIdx(0);
    } catch (err) {
      toast.error('Failed to load profiles');
    } finally {
      setLoading(false);
    }
  };

  const swipe = async (direction) => {
    const current = profiles[currentIdx];
    if (!current) return;
    setSwiping(direction);
    setTimeout(async () => {
      try {
        const { data } = await api.post('/matches/swipe', {
          target_user_id: current.user_id,
          direction,
        });
        if (data.matched) {
          setMatchModal(current);
        }
        setCurrentIdx(i => i + 1);
      } catch (err) {
        if (err.response?.status === 402) navigate('/subscribe');
        else toast.error(err.response?.data?.error || 'Error');
      } finally {
        setSwiping(null);
      }
    }, 300);
  };

  const current = profiles[currentIdx];
  const next = profiles[currentIdx + 1];

  const getAge = (dob) => {
    if (!dob) return '';
    const diff = Date.now() - new Date(dob).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365));
  };

  if (!isSubscribed) {
    return (
      <div className={styles.page}>
        <div className={styles.gateCard}>
          <div className={styles.gateEmoji}>💕</div>
          <h2>Subscribe to Start Matching</h2>
          <p>Find your campus crush for just KES 20 per week. Start with a free 3-day trial.</p>
          <button className="btn btn-primary" onClick={() => navigate('/subscribe')}>
            Subscribe — KES 20/week
          </button>
          <p className={styles.gateNote}>3-day free trial included</p>
        </div>
      </div>
    );
  }

  if (loading) return (
    <div className={styles.page}>
      <div className={styles.loadingState}>
        <div className={styles.loadingHeart}>💕</div>
        <p>Finding your matches...</p>
      </div>
    </div>
  );

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Discover 🔍</h1>
        <button className={styles.refreshBtn} onClick={fetchProfiles} title="Refresh">
          <RefreshCw size={18} />
        </button>
      </div>

      <div className={styles.cardStack}>
        {!current ? (
          <div className={styles.emptyState}>
            <div style={{ fontSize: '3rem' }}>🌸</div>
            <h3>You've seen everyone!</h3>
            <p>Check back later for new students joining CampusCrush.</p>
            <button className="btn btn-outline" onClick={fetchProfiles}>
              <RefreshCw size={16} /> Refresh
            </button>
          </div>
        ) : (
          <>
            {/* Next card (behind) */}
            {next && (
              <div className={`${styles.profileCard} ${styles.profileCardBehind}`}>
                <div className={styles.cardPhoto} style={{
                  background: `linear-gradient(160deg, ${stringToColor(next.user_id)} 0%, #ffd6de 100%)`
                }}>
                  <div className={styles.photoEmoji}>
                    {next.users?.gender === 'female' ? '👩‍🎓' : next.users?.gender === 'male' ? '👨‍🎓' : '🧑‍🎓'}
                  </div>
                </div>
              </div>
            )}

            {/* Current card */}
            <div className={`${styles.profileCard} ${swiping ? styles[`swiping_${swiping}`] : ''}`}>
              {swiping === 'like' && <div className={`${styles.swipeLabel} ${styles.swipeLabelLike}`}>LOVE 💕</div>}
              {swiping === 'pass' && <div className={`${styles.swipeLabel} ${styles.swipeLabelPass}`}>PASS ✕</div>}
              {swiping === 'super' && <div className={`${styles.swipeLabel} ${styles.swipeLabelSuper}`}>CRUSH ⭐</div>}

              <div className={styles.cardPhoto} style={{
                background: `linear-gradient(160deg, ${stringToColor(current.user_id)} 0%, #ffd6de 100%)`
              }}>
                {current.photos?.[0] ? (
                  <img src={current.photos[0]} alt={current.users?.name} className={styles.cardPhotoImg} />
                ) : (
                  <div className={styles.photoEmoji}>
                    {current.users?.gender === 'female' ? '👩‍🎓' : current.users?.gender === 'male' ? '👨‍🎓' : '🧑‍🎓'}
                  </div>
                )}
                <div className={styles.cardGradient} />
              </div>

              <div className={styles.cardInfo}>
                <div className={styles.cardNameRow}>
                  <h2 className={styles.cardName}>
                    {current.users?.name?.split(' ')[0]}, {getAge(current.users?.date_of_birth)}
                  </h2>
                  <span className={styles.verifiedBadge}>✓</span>
                </div>
                <p className={styles.cardMeta}>🎓 {current.users?.course} • Year {current.users?.year_of_study}</p>
                {current.bio && <p className={styles.cardBio}>{current.bio}</p>}
                {current.interests?.length > 0 && (
                  <div className={styles.interests}>
                    {current.interests.slice(0, 4).map(i => (
                      <span key={i} className={styles.interestTag}>{i}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Action buttons */}
      {current && (
        <div className={styles.actions}>
          <button className={`${styles.actionBtn} ${styles.passBtn}`} onClick={() => swipe('pass')} disabled={!!swiping}>
            <X size={26} />
          </button>
          <button className={`${styles.actionBtn} ${styles.superBtn}`} onClick={() => swipe('supercrush')} disabled={!!swiping}>
            <Star size={20} />
          </button>
          <button className={`${styles.actionBtn} ${styles.likeBtn}`} onClick={() => swipe('like')} disabled={!!swiping}>
            <Heart size={26} fill="white" />
          </button>
        </div>
      )}

      {/* Match modal */}
      {matchModal && (
        <div className={styles.matchOverlay} onClick={() => setMatchModal(null)}>
          <div className={styles.matchModal} onClick={e => e.stopPropagation()}>
            <div className={styles.matchEmoji}>💕</div>
            <h2 className={styles.matchTitle}>It's a Match!</h2>
            <p className={styles.matchSub}>You and <strong>{matchModal.users?.name?.split(' ')[0]}</strong> liked each other!</p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={() => { setMatchModal(null); navigate('/matches'); }}>
                Send Message 💬
              </button>
              <button className="btn btn-ghost" onClick={() => setMatchModal(null)}>Keep Swiping</button>
            </div>
          </div>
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
