import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import styles from './AuthPage.module.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Fill in all fields');
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back! 💕');
      navigate('/discover');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.leftPanel}>
        <Link to="/" className={styles.logo}>💕 CampusCrush</Link>
        <div className={styles.leftContent}>
          <h1>Welcome back,<br /><em>lovebird</em> 🌹</h1>
          <p>Your campus crush might be waiting for you right now.</p>
        </div>
        <div className={styles.floatingHearts}>
          <span style={{ '--d': '0s', '--x': '20%', '--y': '30%' }}>💕</span>
          <span style={{ '--d': '1s', '--x': '70%', '--y': '60%' }}>🌸</span>
          <span style={{ '--d': '0.5s', '--x': '50%', '--y': '20%' }}>💫</span>
        </div>
      </div>

      <div className={styles.rightPanel}>
        <div className={styles.formCard}>
          <h2 className={styles.formTitle}>Sign In</h2>
          <p className={styles.formSubtitle}>Don't have an account? <Link to="/register" className={styles.formLink}>Sign up free</Link></p>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label className="label">Email Address</label>
              <div className={styles.inputWrap}>
                <Mail size={16} className={styles.inputIcon} />
                <input
                  type="email"
                  className={`input-field ${styles.inputWithIcon}`}
                  placeholder="your@university.ac.ke"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>

            <div className={styles.field}>
              <label className="label">Password</label>
              <div className={styles.inputWrap}>
                <Lock size={16} className={styles.inputIcon} />
                <input
                  type={showPw ? 'text' : 'password'}
                  className={`input-field ${styles.inputWithIcon}`}
                  placeholder="Your password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                />
                <button type="button" className={styles.eyeBtn} onClick={() => setShowPw(!showPw)}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className={`btn btn-primary ${styles.submitBtn}`} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In 💕'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
