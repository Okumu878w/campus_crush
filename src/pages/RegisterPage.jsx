import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import styles from './AuthPage.module.css';

const UNIVERSITIES = [
  'University of Nairobi', 'Kenyatta University', 'Moi University',
  'University of Kabianga', 'Strathmore University', 'USIU Africa',
  'Daystar University', 'Maseno University', 'Egerton University',
  'Jomo Kenyatta University', 'Multimedia University', 'Mount Kenya University',
  'KCA University', 'Catholic University of East Africa', 'Other',
];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', password: '', university: '',
    course: '', year_of_study: '', gender: '', date_of_birth: '',
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleNext = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return toast.error('Fill in all fields');
    if (form.password.length < 8) return toast.error('Password must be at least 8 characters');
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.university || !form.course || !form.year_of_study || !form.gender || !form.date_of_birth) {
      return toast.error('Fill in all fields');
    }
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Welcome to CampusCrush 💕');
      navigate('/profile/edit');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.leftPanel}>
        <Link to="/" className={styles.logo}>💕 CampusCrush</Link>
        <div className={styles.leftContent}>
          <h1>Join your<br /><em>campus community</em> 🎓</h1>
          <p>Thousands of students are finding connections right now. Your story starts here.</p>
        </div>
        <div className={styles.floatingHearts}>
          <span style={{ '--d': '0s', '--x': '15%', '--y': '40%' }}>💕</span>
          <span style={{ '--d': '1.5s', '--x': '75%', '--y': '55%' }}>🌸</span>
          <span style={{ '--d': '0.8s', '--x': '40%', '--y': '25%' }}>✨</span>
        </div>
      </div>

      <div className={styles.rightPanel}>
        <div className={styles.formCard}>
          {/* Step indicator */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
            {[1, 2].map(s => (
              <div key={s} style={{
                height: '4px', flex: 1, borderRadius: '4px',
                background: s <= step ? 'var(--rose)' : 'var(--border)',
                transition: 'background 0.3s',
              }} />
            ))}
          </div>

          <h2 className={styles.formTitle}>{step === 1 ? 'Create Account' : 'Your Details'}</h2>
          <p className={styles.formSubtitle}>
            {step === 1
              ? <>Already registered? <Link to="/login" className={styles.formLink}>Sign in</Link></>
              : 'Step 2 of 2 — Academic info'}
          </p>

          {step === 1 ? (
            <form onSubmit={handleNext} className={styles.form}>
              <div className={styles.field}>
                <label className="label">Full Name</label>
                <input className="input-field" placeholder="e.g. Okumu Peter Wanjala" value={form.name} onChange={e => set('name', e.target.value)} />
              </div>
              <div className={styles.field}>
                <label className="label">Email Address</label>
                <input className="input-field" type="email" placeholder="your@email.com" value={form.email} onChange={e => set('email', e.target.value)} />
              </div>
              <div className={styles.field}>
                <label className="label">Password</label>
                <div className={styles.inputWrap}>
                  <input
                    className={`input-field ${styles.inputWithIcon}`}
                    type={showPw ? 'text' : 'password'}
                    placeholder="Min. 8 characters"
                    value={form.password}
                    onChange={e => set('password', e.target.value)}
                    style={{ paddingRight: '2.5rem' }}
                  />
                  <button type="button" className={styles.eyeBtn} onClick={() => setShowPw(!showPw)}>
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <button type="submit" className={`btn btn-primary ${styles.submitBtn}`}>
                Continue →
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.field}>
                <label className="label">University</label>
                <select className="input-field" value={form.university} onChange={e => set('university', e.target.value)}>
                  <option value="">Select your university</option>
                  {UNIVERSITIES.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <div className={styles.twoCol}>
                <div className={styles.field}>
                  <label className="label">Course</label>
                  <input className="input-field" placeholder="e.g. Computer Science" value={form.course} onChange={e => set('course', e.target.value)} />
                </div>
                <div className={styles.field}>
                  <label className="label">Year</label>
                  <select className="input-field" value={form.year_of_study} onChange={e => set('year_of_study', e.target.value)}>
                    <option value="">Year</option>
                    {[1,2,3,4,5,6].map(y => <option key={y} value={y}>Year {y}</option>)}
                  </select>
                </div>
              </div>
              <div className={styles.twoCol}>
                <div className={styles.field}>
                  <label className="label">Gender</label>
                  <select className="input-field" value={form.gender} onChange={e => set('gender', e.target.value)}>
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className={styles.field}>
                  <label className="label">Date of Birth</label>
                  <input className="input-field" type="date" value={form.date_of_birth} onChange={e => set('date_of_birth', e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setStep(1)} style={{ flex: 1, justifyContent: 'center' }}>
                  ← Back
                </button>
                <button type="submit" className={`btn btn-primary`} disabled={loading} style={{ flex: 2, justifyContent: 'center' }}>
                  {loading ? 'Creating...' : 'Create Account 💕'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
