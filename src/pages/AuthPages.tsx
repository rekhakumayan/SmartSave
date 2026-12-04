import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { setSession, lang, toggleLang, t } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.login({ email, password });
      sessionStorage.setItem('smartsave_welcome_mode', 'login');
      setSession(res);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Login failed.', 'लॉग इन विफल रहा।'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ss-auth-page">
      <div className="ss-auth-card ss-card">
        <div className="ss-rupee-strip" />
        <div className="ss-auth-body">
          <div className="ss-actions" style={{ justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <Link to="/" className="ss-brand">
              <span className="ss-logo">₹</span>
              <strong>SmartSave</strong>
            </Link>
            <button type="button" className="ss-btn ss-btn-outline ss-btn-sm" onClick={toggleLang}>
              🌐 {lang === 'hi' ? 'English' : 'हिन्दी'}
            </button>
          </div>
          <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.45rem' }}>{t('Welcome back', 'वापसी पर स्वागत है')}</h1>
          <p className="ss-page-subtitle">{t('Sign in to view your savings insights and budgets.', 'अपनी बचत और बजट देखने के लिए लॉग इन करें।')}</p>

          {error && (
            <div className="ss-alert ss-alert-error" style={{ marginTop: '1rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="ss-stack" style={{ marginTop: '1.25rem' }}>
            <div className="ss-field">
              <label htmlFor="email">{t('Email Address', 'ईमेल पता')}</label>
              <input
                id="email"
                type="email"
                className="ss-input"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div className="ss-field">
              <label htmlFor="password">{t('Password', 'पासवर्ड')}</label>
              <input
                id="password"
                type="password"
                className="ss-input"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            <button type="submit" className="ss-btn ss-btn-primary" disabled={loading}>
              {loading ? t('Signing in...', 'लॉग इन हो रहा है...') : t('Sign In', 'लॉग इन करें')}
            </button>
          </form>

          <div className="ss-actions" style={{ justifyContent: 'space-between', marginTop: '1.25rem', fontSize: '0.85rem' }}>
            <Link to="/forgot-password" style={{ color: 'var(--ss-primary)' }}>
              {t('Forgot password?', 'पासवर्ड भूल गए?')}
            </Link>
            <span className="ss-meta">
              {t('New here?', 'नए उपयोगकर्ता?')}{' '}
              <Link to="/register" style={{ color: 'var(--ss-primary)', fontWeight: 600 }}>
                {t('Create account', 'खाता बनाएँ')}
              </Link>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { setSession, lang, setLang, toggleLang, t } = useAuth();
  const navigate = useNavigate();
  const [showLangModal, setShowLangModal] = useState(true);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState(50000);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.register({
        full_name: fullName,
        email,
        monthly_income: Number(monthlyIncome),
        password,
        currency: 'INR',
      });
      sessionStorage.setItem('smartsave_welcome_mode', 'register');
      setSession(res);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Registration failed.', 'खाता बनाना विफल रहा।'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ss-auth-page">
      {showLangModal && (
        <div className="ss-modal-backdrop">
          <div className="ss-modal-card ss-card" style={{ maxWidth: 440 }}>
            <div className="ss-rupee-strip" />
            <div className="ss-modal-body">
              <div className="ss-modal-emoji">🌐</div>
              <h2 style={{ margin: '0 0 0.45rem', fontSize: '1.35rem' }}>
                Choose Your Language / अपनी भाषा चुनें
              </h2>
              <p className="ss-meta" style={{ fontSize: '0.94rem', marginBottom: '1.25rem' }}>
                Select your preferred language to create your SmartSave account.
                <br />
                अपना खाता बनाने के लिए पसंदीदा भाषा चुनें।
              </p>
              <div className="ss-stack" style={{ gap: '0.7rem' }}>
                <button
                  type="button"
                  className="ss-btn ss-btn-primary"
                  onClick={() => {
                    setLang('en');
                    setShowLangModal(false);
                  }}
                >
                  Continue in English
                </button>
                <button
                  type="button"
                  className="ss-btn ss-btn-outline"
                  onClick={() => {
                    setLang('hi');
                    setShowLangModal(false);
                  }}
                >
                  हिन्दी में जारी रखें (Hindi)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="ss-auth-card ss-card">
        <div className="ss-rupee-strip" />
        <div className="ss-auth-body">
          <div className="ss-actions" style={{ justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <Link to="/" className="ss-brand">
              <span className="ss-logo">₹</span>
              <strong>SmartSave</strong>
            </Link>
            <button type="button" className="ss-btn ss-btn-outline ss-btn-sm" onClick={toggleLang}>
              🌐 {lang === 'hi' ? 'English' : 'हिन्दी'}
            </button>
          </div>
          <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.45rem' }}>{t('Create your account', 'अपना खाता बनाएँ')}</h1>
          <p className="ss-page-subtitle">{t('Start tracking spending and receiving smart saving plans.', 'खर्च ट्रैक करना और बचत सुझाव पाना शुरू करें।')}</p>

          {error && (
            <div className="ss-alert ss-alert-error" style={{ marginTop: '1rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="ss-stack" style={{ marginTop: '1.25rem' }}>
            <div className="ss-field">
              <label htmlFor="full_name">{t('Full Name', 'पूरा नाम')}</label>
              <input
                id="full_name"
                type="text"
                className="ss-input"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Sharma"
              />
            </div>
            <div className="ss-field">
              <label htmlFor="reg_email">{t('Email Address', 'ईमेल पता')}</label>
              <input
                id="reg_email"
                type="email"
                className="ss-input"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aarav@example.com"
              />
            </div>
            <div className="ss-field">
              <label htmlFor="monthly_income">{t('Monthly Income (INR ₹)', 'मासिक आय (INR ₹)')}</label>
              <input
                id="monthly_income"
                type="number"
                className="ss-input"
                required
                min={0}
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(Number(e.target.value))}
              />
            </div>
            <div className="ss-field">
              <label htmlFor="reg_password">{t('Password (min 8 characters)', 'पासवर्ड (कम से कम 8 अक्षर)')}</label>
              <input
                id="reg_password"
                type="password"
                className="ss-input"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            <button type="submit" className="ss-btn ss-btn-primary" disabled={loading}>
              {loading ? t('Creating account...', 'खाता बन रहा है...') : t('Create Account', 'खाता बनाएँ')}
            </button>
          </form>

          <div style={{ marginTop: '1.25rem', fontSize: '0.85rem' }}>
            <span className="ss-meta">
              {t('Already have an account?', 'पहले से खाता है?')}{' '}
              <Link to="/login" style={{ color: 'var(--ss-primary)', fontWeight: 600 }}>
                {t('Sign In', 'लॉग इन करें')}
              </Link>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const { t } = useAuth();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const requestToken = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await api.forgotPassword(email);
      setStatusMsg(res.message);
      if (res.reset_token_preview) setToken(res.reset_token_preview);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not request reset token.');
    }
  };

  const completeReset = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await api.resetPassword(token, newPassword);
      setStatusMsg(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password reset failed.');
    }
  };

  return (
    <div className="ss-auth-page">
      <div className="ss-auth-card ss-card">
        <div className="ss-rupee-strip" />
        <div className="ss-auth-body">
          <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.4rem' }}>{t('Reset Password', 'पासवर्ड रीसेट करें')}</h1>
          <p className="ss-page-subtitle">{t('Request a reset token and set a new password.', 'रीसेट टोकन प्राप्त करें और नया पासवर्ड सेट करें।')}</p>

          {statusMsg && <div className="ss-alert ss-alert-success" style={{ marginTop: '1rem' }}>{statusMsg}</div>}
          {error && <div className="ss-alert ss-alert-error" style={{ marginTop: '1rem' }}>{error}</div>}

          <form onSubmit={requestToken} className="ss-stack" style={{ marginTop: '1.2rem', paddingBottom: '1rem', borderBottom: '1px solid var(--ss-border)' }}>
            <div className="ss-field">
              <label>{t('Account Email', 'खाता ईमेल')}</label>
              <input type="email" className="ss-input" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <button type="submit" className="ss-btn ss-btn-outline">{t('Request Reset Token', 'रीसेट टोकन माँगें')}</button>
          </form>

          <form onSubmit={completeReset} className="ss-stack" style={{ marginTop: '1.2rem' }}>
            <div className="ss-field">
              <label>{t('Reset Token', 'रीसेट टोकन')}</label>
              <input type="text" className="ss-input" required minLength={10} value={token} onChange={(e) => setToken(e.target.value)} />
            </div>
            <div className="ss-field">
              <label>{t('New Password (min 8 chars)', 'नया पासवर्ड (कम से कम 8 अक्षर)')}</label>
              <input type="password" className="ss-input" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            </div>
            <button type="submit" className="ss-btn ss-btn-primary">{t('Update Password', 'पासवर्ड अपडेट करें')}</button>
          </form>

          <div style={{ marginTop: '1rem', fontSize: '0.88rem' }}>
            <Link to="/login" style={{ color: 'var(--ss-primary)' }}>← {t('Back to Login', 'लॉग इन पर वापस जाएँ')}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
