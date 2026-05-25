import { Link } from 'react-router-dom';
import { Heart, Shield, Zap, Users } from 'lucide-react';
import styles from './LandingPage.module.css';

const features = [
  { icon: Shield, title: 'Student Verified', desc: 'Only real university students. No fake profiles, no strangers.' },
  { icon: Heart, title: 'Smart Matching', desc: 'Matched by campus, course, and compatibility — not just looks.' },
  { icon: Zap, title: 'KES 20/week', desc: 'Affordable subscription. Less than a cup of chai for love.' },
  { icon: Users, title: 'Campus First', desc: 'Meet people from your university. Same campus, real connections.' },
];

export default function LandingPage() {
  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logo}>
          <span>💕</span>
          <span className={styles.logoText}>CampusCrush</span>
        </div>
        <div className={styles.headerActions}>
          <Link to="/login" className="btn btn-ghost">Sign in</Link>
          <Link to="/register" className="btn btn-primary">Get Started</Link>
        </div>
      </header>

      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroBg}>
          <div className={styles.blob1} />
          <div className={styles.blob2} />
        </div>
        <div className={styles.heroContent}>
          <div className={styles.badge}>🎓 Campus-Exclusive Dating</div>
          <h1 className={styles.heroTitle}>
            Find your<br />
            <em>campus crush</em>
          </h1>
          <p className={styles.heroSubtitle}>
            The dating app built exclusively for Kenyan university students.
            Verified. Safe. Real connections.
          </p>
          <div className={styles.heroCta}>
            <Link to="/register" className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1rem' }}>
              Start for Free
            </Link>
            <span className={styles.heroNote}>3-day free trial • KES 20/week after</span>
          </div>
        </div>
        <div className={styles.heroVisual}>
          <div className={styles.phoneFrame}>
            <div className={styles.phoneMockup}>
              <div className={styles.mockCard}>
                <div className={styles.mockPhoto} />
                <div className={styles.mockInfo}>
                  <div className={styles.mockName}>Sarah K., 21</div>
                  <div className={styles.mockCourse}>🎓 Business & Finance • Year 3</div>
                  <div className={styles.mockBio}>Coffee addict, bookworm, and occasional poet ☕📚</div>
                </div>
                <div className={styles.mockActions}>
                  <button className={styles.mockPass}>✕</button>
                  <button className={styles.mockLike}>💕</button>
                </div>
              </div>
              <div className={styles.matchBadge}>💕 It's a Match!</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className={styles.features}>
        <div className="container">
          <h2 className={styles.sectionTitle}>Why CampusCrush?</h2>
          <div className={styles.featuresGrid}>
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className={`${styles.featureCard} card`}>
                <div className={styles.featureIcon}>
                  <Icon size={22} />
                </div>
                <h3 className={styles.featureTitle}>{title}</h3>
                <p className={styles.featureDesc}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className={styles.pricing}>
        <div className="container">
          <h2 className={styles.sectionTitle}>Simple Pricing</h2>
          <div className={styles.pricingCards}>
            <div className={`${styles.pricingCard} card`}>
              <div className={styles.pricingBadge}>Basic</div>
              <div className={styles.price}><span>KES</span> 20 <small>/week</small></div>
              <ul className={styles.pricingList}>
                <li>✅ Unlimited browsing</li>
                <li>✅ Match & chat</li>
                <li>✅ 1 super crush/day</li>
                <li>✅ Campus events</li>
              </ul>
              <Link to="/register" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Try Free for 3 Days
              </Link>
            </div>
            <div className={`${styles.pricingCard} ${styles.pricingCardPremium} card`}>
              <div className={styles.pricingBadgePremium}>✨ Premium</div>
              <div className={styles.price} style={{ color: 'white' }}><span>KES</span> 50 <small>/week</small></div>
              <ul className={styles.pricingList} style={{ color: 'rgba(255,255,255,0.9)' }}>
                <li>✅ Everything in Basic</li>
                <li>✅ See who liked you</li>
                <li>✅ Unlimited super crushes</li>
                <li>✅ Profile boost</li>
                <li>✅ Read receipts</li>
              </ul>
              <Link to="/register" className="btn btn-gold" style={{ width: '100%', justifyContent: 'center' }}>
                Go Premium
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <p>💕 CampusCrush — Made for Kenyan students, with love.</p>
        <p style={{ fontSize: '0.8rem', marginTop: '0.5rem', opacity: 0.6 }}>
          © 2025 CampusCrush. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
