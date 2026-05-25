import { useNavigate } from 'react-router-dom';
import { Edit2, Star, LogOut, Crown, Bell, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import styles from './ProfilePage.module.css';

export default function ProfilePage() {
  const { user, profile, subscription, logout } = useAuth();
  const navigate = useNavigate();

  const isSubscribed = subscription && new Date(subscription.expires_at) > new Date();
  const isPremium = isSubscribed && subscription?.plan === 'premium';

  const getAge = (dob) => {
    if (!dob) return '';
    return Math.floor((Date.now() - new Date(dob).getTime()) / (1000 * 60 * 60 * 24 * 365));
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className={styles.page}>
      {/* Profile header */}
      <div className={styles.profileHeader}>
        <div className={styles.avatarWrap}>
          <div className={styles.avatar}>
            {profile?.photos?.[0]
              ? <img src={profile.photos[0]} alt={user?.name} />
              : <span>{user?.gender === 'female' ? '👩‍🎓' : '👨‍🎓'}</span>
            }
          </div>
          {isPremium && <div className={styles.premiumBadge}><Crown size={12} /> Premium</div>}
        </div>

        <h1 className={styles.name}>
          {user?.name}
          {getAge(user?.date_of_birth) && `, ${getAge(user?.date_of_birth)}`}
        </h1>
        <p className={styles.university}>🎓 {user?.university}</p>
        <p className={styles.course}>{user?.course} • Year {user?.year_of_study}</p>

        {profile?.bio && <p className={styles.bio}>{profile.bio}</p>}

        {profile?.interests?.length > 0 && (
          <div className={styles.interests}>
            {profile.interests.map(i => (
              <span key={i} className={styles.tag}>{i}</span>
            ))}
          </div>
        )}

        <button className="btn btn-outline" style={{ marginTop: '1.25rem' }} onClick={() => navigate('/profile/edit')}>
          <Edit2 size={16} /> Edit Profile
        </button>
      </div>

      {/* Subscription status */}
      <div className={`${styles.section} card`}>
        <div className={styles.sectionHeader}>
          <Star size={18} className={styles.sectionIcon} />
          <h2 className={styles.sectionTitle}>Subscription</h2>
        </div>
        {isSubscribed ? (
          <div className={styles.subActive}>
            <div className={styles.subBadge}>
              {isPremium ? '✨ Premium' : '💕 Basic'}
            </div>
            <p className={styles.subExpiry}>
              Expires: {new Date(subscription.expires_at).toLocaleDateString()}
            </p>
            {!isPremium && (
              <button className="btn btn-gold" style={{ marginTop: '0.75rem' }} onClick={() => navigate('/subscribe')}>
                Upgrade to Premium
              </button>
            )}
          </div>
        ) : (
          <div className={styles.subInactive}>
            <p>No active subscription</p>
            <button className="btn btn-primary" style={{ marginTop: '0.75rem' }} onClick={() => navigate('/subscribe')}>
              Subscribe — KES 20/week
            </button>
          </div>
        )}
      </div>

      {/* Settings */}
      <div className={`${styles.section} card`}>
        <div className={styles.sectionHeader}>
          <Shield size={18} className={styles.sectionIcon} />
          <h2 className={styles.sectionTitle}>Account</h2>
        </div>
        <div className={styles.settingsList}>
          <div className={styles.settingRow}>
            <div>
              <p className={styles.settingLabel}>Email</p>
              <p className={styles.settingValue}>{user?.email}</p>
            </div>
            <span className={`${styles.badge} ${user?.is_verified ? styles.badgeGreen : styles.badgeOrange}`}>
              {user?.is_verified ? 'Verified' : 'Unverified'}
            </span>
          </div>
          <div className={styles.settingDivider} />
          <div className={styles.settingRow}>
            <div>
              <p className={styles.settingLabel}>University</p>
              <p className={styles.settingValue}>{user?.university}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Logout */}
      <button className={styles.logoutBtn} onClick={handleLogout}>
        <LogOut size={16} />
        Sign Out
      </button>

      <p className={styles.footer}>CampusCrush v1.0 • Made with 💕 for Kenyan students</p>
    </div>
  );
}
