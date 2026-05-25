import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import styles from './EditProfilePage.module.css';

const INTEREST_OPTIONS = [
  '📚 Reading', '🎵 Music', '🎮 Gaming', '⚽ Football', '🏋️ Gym',
  '🍳 Cooking', '✈️ Travel', '🎨 Art', '💃 Dancing', '📸 Photography',
  '🎬 Movies', '🌿 Nature', '💻 Tech', '🎤 Karaoke', '🏃 Running',
  '🎸 Guitar', '🧘 Yoga', '🎂 Baking', '📺 Netflix', '☕ Coffee',
];

const RELATIONSHIP_GOALS = [
  { value: 'serious', label: '💍 Serious Relationship' },
  { value: 'casual', label: '🌸 Casual Dating' },
  { value: 'friendship', label: '🤝 Friendship' },
  { value: 'open', label: '✨ Open to Anything' },
];

const PERSONALITY_TYPES = [
  { value: 'introvert', label: '🌙 Introvert' },
  { value: 'extrovert', label: '☀️ Extrovert' },
  { value: 'ambivert', label: '🌗 Ambivert' },
];

export default function EditProfilePage() {
  const { profile, refreshUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    bio: '',
    interests: [],
    relationship_goal: '',
    personality_type: '',
    looking_for_gender: 'any',
    photos: [],
    photoUrl: '',
  });

  // ✅ Handle both string URLs and {url, public_id} objects
  useEffect(() => {
    if (profile) {
      setForm({
        bio: profile.bio || '',
        interests: profile.interests || [],
        relationship_goal: profile.relationship_goal || '',
        personality_type: profile.personality_type || '',
        looking_for_gender: profile.looking_for_gender || 'any',
        photos: (profile.photos || []).map(p =>
          typeof p === 'string' ? { url: p, public_id: null } : p
        ),
        photoUrl: '',
      });
    }
  }, [profile]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const toggleInterest = (interest) => {
    setForm(f => ({
      ...f,
      interests: f.interests.includes(interest)
        ? f.interests.filter(i => i !== interest)
        : f.interests.length < 8
          ? [...f.interests, interest]
          : f.interests,
    }));
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (form.photos.length >= 6) return toast.error('Max 6 photos');
    if (file.size > 5 * 1024 * 1024) return toast.error('Photo must be under 5MB');

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('photo', file);

      const { data } = await api.post('/upload/photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      set('photos', [...form.photos, { url: data.url, public_id: data.public_id }]);
      toast.success('Photo uploaded! 📸');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removePhoto = async (idx) => {
    const photo = form.photos[idx];
    try {
      if (photo.public_id) {
        await api.delete('/upload/photo', { data: { public_id: photo.public_id } });
      }
      set('photos', form.photos.filter((_, i) => i !== idx));
      toast.success('Photo removed');
    } catch {
      toast.error('Failed to remove photo');
    }
  };

  // ✅ Save only URLs to DB
  const handleSave = async () => {
    setLoading(true);
    try {
      await api.post('/profiles', {
        bio: form.bio,
        interests: form.interests,
        relationship_goal: form.relationship_goal,
        personality_type: form.personality_type,
        looking_for_gender: form.looking_for_gender,
        photos: form.photos.map(p => p.url || p),
      });
      await refreshUser();
      toast.success('Profile saved! 💕');
      navigate('/profile');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate('/profile')}>
          <ArrowLeft size={20} />
        </button>
        <h1 className={styles.title}>Edit Profile</h1>
        <button
          className="btn btn-primary"
          style={{ padding: '0.5rem 1.25rem' }}
          onClick={handleSave}
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Save'}
        </button>
      </div>

      <div className={styles.sections}>

        {/* Photos */}
        <div className={`${styles.section} card`}>
          <h2 className={styles.sectionTitle}>📸 Photos <span>(up to 6)</span></h2>
          <div className={styles.photoGrid}>
            {form.photos.map((photo, i) => (
              <div key={i} className={styles.photoThumb}>
                <img
                  src={photo.url || photo}
                  alt={`Photo ${i + 1}`}
                />
                <button
                  className={styles.removePhoto}
                  onClick={() => removePhoto(i)}
                  type="button"
                >
                  <X size={12} />
                </button>
                {i === 0 && <span className={styles.mainPhotoLabel}>Main</span>}
              </div>
            ))}
            {form.photos.length < 6 && (
              <div
                className={`${styles.photoAdd} ${uploading ? styles.photoAddLoading : ''}`}
                onClick={() => !uploading && fileInputRef.current?.click()}
              >
                {uploading
                  ? <span style={{ fontSize: '1.2rem' }}>⏳</span>
                  : <Plus size={24} className={styles.photoAddIcon} />
                }
                <span style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
                  {uploading ? 'Uploading...' : 'Add Photo'}
                </span>
              </div>
            )}
          </div>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            style={{ display: 'none' }}
            onChange={handlePhotoUpload}
          />
          <p className={styles.photoHint}>
            📷 Click the + box to upload from your device. Max 5MB per photo, up to 6 photos.
          </p>
        </div>

        {/* Bio */}
        <div className={`${styles.section} card`}>
          <h2 className={styles.sectionTitle}>✍️ About Me</h2>
          <textarea
            className={`input-field ${styles.bioTextarea}`}
            placeholder="Write something interesting about yourself... (max 200 characters)"
            value={form.bio}
            onChange={e => set('bio', e.target.value.slice(0, 200))}
            rows={4}
          />
          <p className={styles.charCount}>{form.bio.length}/200</p>
        </div>

        {/* Interests */}
        <div className={`${styles.section} card`}>
          <h2 className={styles.sectionTitle}>💕 Interests <span>(pick up to 8)</span></h2>
          <div className={styles.interestGrid}>
            {INTEREST_OPTIONS.map(interest => (
              <button
                key={interest}
                className={`${styles.interestBtn} ${form.interests.includes(interest) ? styles.interestBtnActive : ''}`}
                onClick={() => toggleInterest(interest)}
              >
                {interest}
              </button>
            ))}
          </div>
        </div>

        {/* Relationship goal */}
        <div className={`${styles.section} card`}>
          <h2 className={styles.sectionTitle}>🎯 Looking For</h2>
          <div className={styles.optionGrid}>
            {RELATIONSHIP_GOALS.map(({ value, label }) => (
              <button
                key={value}
                className={`${styles.optionBtn} ${form.relationship_goal === value ? styles.optionBtnActive : ''}`}
                onClick={() => set('relationship_goal', value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Personality */}
        <div className={`${styles.section} card`}>
          <h2 className={styles.sectionTitle}>🧠 Personality</h2>
          <div className={styles.optionGrid}>
            {PERSONALITY_TYPES.map(({ value, label }) => (
              <button
                key={value}
                className={`${styles.optionBtn} ${form.personality_type === value ? styles.optionBtnActive : ''}`}
                onClick={() => set('personality_type', value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Preferences */}
        <div className={`${styles.section} card`}>
          <h2 className={styles.sectionTitle}>👥 Show Me</h2>
          <div className={styles.optionGrid}>
            {[
              { value: 'any', label: '🌈 Everyone' },
              { value: 'male', label: '👨 Men' },
              { value: 'female', label: '👩 Women' },
            ].map(({ value, label }) => (
              <button
                key={value}
                className={`${styles.optionBtn} ${form.looking_for_gender === value ? styles.optionBtnActive : ''}`}
                onClick={() => set('looking_for_gender', value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <button
          className="btn btn-primary"
          style={{ width: '100%', justifyContent: 'center', padding: '1rem' }}
          onClick={handleSave}
          disabled={loading}
        >
          {loading ? 'Saving...' : '💾 Save Profile'}
        </button>

      </div>
    </div>
  );
}