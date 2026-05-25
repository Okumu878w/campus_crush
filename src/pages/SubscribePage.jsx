import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import styles from './SubscribePage.module.css';

const PLANS = [
  {
    id: 'weekly',
    label: 'Basic',
    price: 20,
    period: '/week',
    icon: '💕',
    color: 'var(--rose)',
    features: [
      'Browse unlimited profiles',
      'Match & chat with others',
      '1 Super Crush per day',
      'Access campus events',
      'Student-verified profiles',
    ],
  },
  {
    id: 'premium',
    label: 'Premium',
    price: 50 ,
    period: '/week',
    icon: '✨',
    color: 'var(--gold)',
    popular: true,
    features: [
      'Everything in Basic',
      'See who liked you',
      'Unlimited Super Crushes',
      'Profile boost (appear first)',
      'Read receipts',
      'Priority matching',
    ],
  },
];

export default function SubscribePage() {
  const { refreshUser, user } = useAuth(); // ✅ user added
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState('weekly');
  const [step, setStep] = useState('plan');
  const [loading, setLoading] = useState(false);

  // ✅ Handle redirect back from Paystack
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get('status');
    const reference = params.get('reference') || params.get('trxref');

    if (status === 'success' && reference) {
      verifyPayment(reference);
    }
  }, []);

  const handlePay = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/subscriptions/initiate', {
        plan: selectedPlan,
        email: user.email, // ✅ now works
      });
      window.location.href = data.authorization_url;
    } catch (err) {
      toast.error(err.response?.data?.error || 'Payment failed');
      setLoading(false);
    }
  };

  const verifyPayment = async (reference) => {
    setStep('pending');
    try {
      await api.post('/subscriptions/verify', { reference });
      await refreshUser();
      toast.success('Subscription activated! 💕');
      navigate('/discover');
    } catch {
      toast.error('Payment verification failed. Contact support.');
      setStep('plan');
    }
  };

  const handleDevActivate = async () => {
    setLoading(true);
    try {
      await api.post('/subscriptions/activate-dev', { plan: selectedPlan });
      await refreshUser();
      toast.success('Subscription activated! Welcome 💕');
      navigate('/discover');
    } catch {
      toast.error('Activation failed');
    } finally {
      setLoading(false);
    }
  };

  const plan = PLANS.find(p => p.id === selectedPlan);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate(-1)}>
          <ArrowLeft size={20} />
        </button>
        <h1 className={styles.title}>Subscribe</h1>
      </div>

      {step === 'plan' && (
        <>
          <div className={styles.hero}>
            <div className={styles.heroEmoji}>💕</div>
            <h2 className={styles.heroTitle}>Unlock CampusCrush</h2>
            <p className={styles.heroSub}>Start with 3 days free, then choose your plan.</p>
          </div>

          <div className={styles.plans}>
            {PLANS.map(p => (
              <div
                key={p.id}
                className={`${styles.planCard} ${selectedPlan === p.id ? styles.planCardActive : ''} card`}
                onClick={() => setSelectedPlan(p.id)}
              >
                {p.popular && <div className={styles.popularBadge}>Most Popular ⭐</div>}
                <div className={styles.planHeader}>
                  <span className={styles.planIcon}>{p.icon}</span>
                  <div>
                    <h3 className={styles.planLabel}>{p.label}</h3>
                    <div className={styles.planPrice}>
                      <span>KES {p.price}</span><small>{p.period}</small>
                    </div>
                  </div>
                  <div className={`${styles.planRadio} ${selectedPlan === p.id ? styles.planRadioActive : ''}`}>
                    {selectedPlan === p.id && <Check size={14} />}
                  </div>
                </div>
                <ul className={styles.planFeatures}>
                  {p.features.map(f => (
                    <li key={f}><span className={styles.checkmark}>✓</span> {f}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <button
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '1rem', fontSize: '1rem' }}
            onClick={() => setStep('payment')}
          >
            Continue with {plan?.label} — KES {plan?.price}/week →
          </button>
          <p className={styles.trialNote}>✅ 3-day free trial • Cancel anytime • Pay via Paystack</p>

          
        </>
      )}

      {step === 'payment' && (
        <div className={styles.paymentCard}>
          <div className={styles.paymentSummary}>
            <span>{plan?.icon} {plan?.label}</span>
            <span className={styles.paymentAmount}>KES {plan?.price}/week</span>
          </div>

          <div className={styles.paystackInfo}>
            <p style={{ color: 'var(--slate)', fontSize: '0.9rem', marginBottom: '0.75rem' }}>
              You'll be redirected to Paystack's secure checkout where you can pay via:
            </p>
            <div className={styles.payMethods}>
              <span>💳 Card</span>
              <span>📱 M-Pesa</span>
              <span>🏦 Bank Transfer</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              className="btn btn-ghost"
              onClick={() => setStep('plan')}
              style={{ flex: 1, justifyContent: 'center' }}
            >
              ← Back
            </button>
            <button
              className="btn btn-primary"
              style={{ flex: 2, justifyContent: 'center' }}
              onClick={handlePay}
              disabled={loading}
            >
              {loading ? 'Redirecting...' : `Pay KES ${plan?.price} via Paystack`}
            </button>
          </div>
        </div>
      )}

      {step === 'pending' && (
        <div className={styles.pendingCard}>
          <div className={styles.pendingIcon}>⏳</div>
          <h2 className={styles.pendingTitle}>Verifying Payment...</h2>
          <p className={styles.pendingSub}>
            Please wait while we confirm your payment.
          </p>
        </div>
      )}
    </div>
  );
}