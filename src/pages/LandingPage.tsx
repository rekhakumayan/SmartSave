import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { HealthResponse } from '../types/smartsave';

const RUPEE_NOTES = [
  { label: '₹', color: 'var(--inr-10)', name: 'Chocolate Brown' },
  { label: '₹', color: 'var(--inr-20)', name: 'Greenish Yellow' },
  { label: '₹', color: 'var(--inr-50)', name: 'Fluorescent Blue' },
  { label: '₹', color: 'var(--inr-100)', name: 'Lavender' },
  { label: '₹', color: 'var(--inr-200)', name: 'Bright Orange' },
  { label: '₹', color: 'var(--inr-500)', name: 'Stone Grey' },
  { label: '₹', color: 'var(--inr-2000)', name: 'Magenta' },
];

export function LandingPage() {
  const { isAuthenticated, isDark, lang, toggleTheme, toggleLang, t } = useAuth();
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .health()
      .then((res) => {
        setHealth(res);
        setLoading(false);
      })
      .catch(() => {
        setHealth(null);
        setLoading(false);
      });
  }, []);

  return (
    <>
      <div className="ss-rupee-strip" />
      <div className="ss-landing">
        <header className="ss-landing-header">
          <div className="ss-brand">
            <span className="ss-logo">₹</span>
            <div>
              <div className="ss-brand-name">SmartSave</div>
              <div className="ss-brand-sub">{t('Indian Rupee Personal Finance', 'भारतीय रुपये मनी ट्रैकर')}</div>
            </div>
          </div>

          <div className="ss-actions">
            <span className={`ss-status-pill ${health?.status === 'healthy' ? 'connected' : ''}`}>
              <span className="ss-dot" />
              {loading
                ? t('Checking API...', 'जाँच हो रही है...')
                : health
                ? `${t('API Connected', 'API जुड़ा है')} · ${health.database}`
                : t('API Offline', 'API बंद है')}
            </span>
            <button type="button" className="ss-btn ss-btn-outline ss-btn-sm" onClick={toggleLang}>
              🌐 {lang === 'hi' ? 'English' : 'हिन्दी'}
            </button>
            <button type="button" className="ss-btn ss-btn-outline ss-btn-sm" onClick={toggleTheme}>
              {isDark ? t('☀ Light', '☀ लाइट') : t('☾ Dark', '☾ डार्क')}
            </button>
            {isAuthenticated ? (
              <Link to="/dashboard" className="ss-btn ss-btn-primary ss-btn-sm">
                {t('Open Dashboard', 'डैशबोर्ड खोलें')}
              </Link>
            ) : (
              <>
                <Link to="/login" className="ss-btn ss-btn-outline ss-btn-sm">
                  {t('Login', 'लॉग इन')}
                </Link>
                <Link to="/register" className="ss-btn ss-btn-primary ss-btn-sm">
                  {t('Get Started', 'शुरू करें')}
                </Link>
              </>
            )}
          </div>
        </header>

        <main className="ss-hero">
          <span className="ss-badge ss-badge-primary">
            {t('Simple Money & Saving Tracker · INR (₹)', 'आसान खर्च और बचत ट्रैकर · INR (₹)')}
          </span>
          <h1>
            {t(
              'See where your money goes and save more every month.',
              'देखें आपका पैसा कहाँ खर्च होता है और हर महीने ज़्यादा बचत करें।'
            )}
          </h1>
          <p className="ss-hero-sub">
            {t(
              'SmartSave makes it easy to track your income and daily spending, set monthly limits, and get simple tips on how to save extra money in Rupees (₹).',
              'SmartSave के साथ अपनी आय और रोज़ाना के खर्च लिखना, मासिक बजट तय करना और रुपये (₹) बचाने के आसान तरीके पाना बेहद सरल है।'
            )}
          </p>

          <div className="ss-note-palette">
            {RUPEE_NOTES.map((note, idx) => (
              <span
                key={idx}
                className="ss-note-chip"
                style={{ background: note.color }}
                title={note.name}
              >
                {note.label}
              </span>
            ))}
          </div>

          <div className="ss-actions" style={{ marginBottom: '2.5rem' }}>
            {isAuthenticated ? (
              <Link to="/dashboard" className="ss-btn ss-btn-primary">
                {t('Go to My Dashboard →', 'मेरे डैशबोर्ड पर जाएँ →')}
              </Link>
            ) : (
              <>
                <Link to="/register" className="ss-btn ss-btn-primary">
                  {t('Create Free Account →', 'मुफ़्त खाता बनाएँ →')}
                </Link>
                <Link to="/login" className="ss-btn ss-btn-outline">
                  {t('Sign In to SmartSave', 'SmartSave में लॉग इन करें')}
                </Link>
              </>
            )}
          </div>

          <div className="ss-grid-cards">
            <div className="ss-card ss-note-card ss-note-50">
              <span className="ss-note-chip" style={{ background: 'var(--inr-50)', marginBottom: '0.6rem' }}>
                ₹
              </span>
              <h3 style={{ marginTop: 0 }}>{t('1. Track Income & Spending', '1. आय और खर्च लिखें')}</h3>
              <p className="ss-meta">
                {t(
                  'Add your monthly salary and daily expenses like food, shopping, bills, and travel in seconds.',
                  'अपनी मासिक सैलरी और खाना, शॉपिंग, बिल व यात्रा जैसे रोज़मर्रा के खर्च कुछ ही सेकंड में जोड़ें।'
                )}
              </p>
            </div>
            <div className="ss-card ss-note-card ss-note-100">
              <span className="ss-note-chip" style={{ background: 'var(--inr-100)', marginBottom: '0.6rem' }}>
                ₹
              </span>
              <h3 style={{ marginTop: 0 }}>{t('2. Set Budgets & Goals', '2. बजट और लक्ष्य तय करें')}</h3>
              <p className="ss-meta">
                {t(
                  'Fix a monthly spending limit and save step-by-step for goals like a laptop, trip, or emergency fund.',
                  'मासिक खर्च की सीमा तय करें और लैपटॉप, यात्रा या इमरजेंसी फंड जैसे लक्ष्यों के लिए बचत करें।'
                )}
              </p>
            </div>
            <div className="ss-card ss-note-card ss-note-200">
              <span className="ss-note-chip" style={{ background: 'var(--inr-200)', marginBottom: '0.6rem' }}>
                ₹
              </span>
              <h3 style={{ marginTop: 0 }}>{t('3. Get Easy Saving Tips', '3. आसान बचत सुझाव पाएँ')}</h3>
              <p className="ss-meta">
                {t(
                  'See where you are spending extra and get clear tips showing how much ₹ you can save each month.',
                  'जानें आप कहाँ ज़्यादा खर्च कर रहे हैं और हर महीने कितने ₹ बचा सकते हैं।'
                )}
              </p>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
