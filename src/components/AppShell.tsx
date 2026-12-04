import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { NotificationItem } from '../types/smartsave';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Home', hi: 'होम', icon: '📊', color: 'var(--inr-50)' },
  { to: '/income', label: 'Add Income', hi: 'आय जोड़ें', icon: '💰', color: 'var(--inr-20)' },
  { to: '/expenses', label: 'Add Expenses', hi: 'खर्च जोड़ें', icon: '🧾', color: 'var(--inr-200)' },
  { to: '/recommendations', label: 'Saving Tips', hi: 'बचत सुझाव', icon: '✨', color: 'var(--inr-100)' },
  { to: '/budgets', label: 'Monthly Budgets', hi: 'मासिक बजट', icon: '🎯', color: 'var(--inr-2000)' },
  { to: '/goals', label: 'Saving Goals', hi: 'बचत लक्ष्य', icon: '🏆', color: 'var(--inr-10)' },
  { to: '/reports', label: 'Reports', hi: 'रिपोर्ट्स', icon: '📈', color: 'var(--inr-50)' },
  { to: '/challenges', label: 'Challenges', hi: 'चुनौतियाँ', icon: '🔥', color: 'var(--inr-200)' },
];

export function AppShell() {
  const { user, isDark, lang, toggleTheme, toggleLang, t, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const loadNotifications = () => {
    api.getNotifications().then(setNotifications).catch(() => {});
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleMarkRead = async (id: string) => {
    await api.markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="ss-layout">
      <aside className={`ss-sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="ss-brand-row">
          <NavLink to="/dashboard" className="ss-brand">
            <span className="ss-logo">₹</span>
            <div>
              <div className="ss-brand-name">SmartSave</div>
              <div className="ss-brand-sub">{t('Finance Coach', 'फाइनेंस कोच')}</div>
            </div>
          </NavLink>
          <button
            type="button"
            className="ss-btn ss-btn-outline ss-btn-sm ss-mobile-close"
            onClick={() => setMenuOpen(false)}
          >
            ✕
          </button>
        </div>

        <nav className="ss-nav" onClick={() => setMenuOpen(false)}>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `ss-nav-link ${isActive ? 'active' : ''}`}
            >
              {({ isActive }) => (
                <>
                  <span
                    className="ss-nav-icon"
                    style={isActive ? { background: item.color } : undefined}
                  >
                    {item.icon}
                  </span>
                  <span>{lang === 'hi' ? item.hi : item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="ss-main-area">
        <div className="ss-rupee-strip" />
        <header className="ss-topbar">
          <div className="ss-topbar-left">
            <button
              type="button"
              className="ss-btn ss-btn-outline ss-btn-sm ss-mobile-toggle"
              onClick={() => setMenuOpen((o) => !o)}
            >
              ☰ {t('Menu', 'मेनू')}
            </button>
            <span className="ss-currency-pill">
              {t('Currency', 'मुद्रा')}: {user?.currency || 'INR'} (₹)
            </span>
          </div>

          <div className="ss-topbar-right">
            <div className="ss-topbar-actions">
              <button
                type="button"
                className="ss-btn ss-btn-outline ss-btn-sm"
                onClick={toggleLang}
                title="Switch Language"
              >
                🌐 {lang === 'hi' ? 'English' : 'हिन्दी'}
              </button>

              <button type="button" className="ss-btn ss-btn-outline ss-btn-sm" onClick={toggleTheme}>
                {isDark ? t('☀ Light', '☀ लाइट') : t('☾ Dark', '☾ डार्क')}
              </button>

              <div className="ss-notif-wrapper">
                <button
                  type="button"
                  className="ss-btn ss-btn-outline ss-btn-sm"
                  onClick={() => {
                    const next = !showNotifs;
                    setShowNotifs(next);
                    if (next) loadNotifications();
                  }}
                >
                  🔔 {t('Alerts', 'अलर्ट')}
                  {unreadCount > 0 && <span className="ss-notif-count">{unreadCount}</span>}
                </button>

                {showNotifs && (
                  <div className="ss-notif-panel ss-card">
                    <div className="ss-notif-head">
                      <strong>{t('Notifications', 'सूचनाएं')}</strong>
                      <button
                        type="button"
                        className="ss-btn ss-btn-outline ss-btn-sm"
                        onClick={() => setShowNotifs(false)}
                      >
                        {t('Close', 'बंद करें')}
                      </button>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="ss-meta">{t('No alerts yet.', 'अभी कोई अलर्ट नहीं है।')}</p>
                    ) : (
                      <div className="ss-notif-list">
                        {notifications.map((n) => (
                          <div key={n.id} className={`ss-notif-item ${!n.is_read ? 'unread' : ''}`}>
                            <div className="ss-notif-title">{n.title}</div>
                            <div className="ss-notif-msg">{n.message}</div>
                            {!n.is_read && (
                              <button
                                type="button"
                                className="ss-btn ss-btn-outline ss-btn-sm"
                                onClick={() => handleMarkRead(n.id)}
                              >
                                {t('Mark read', 'पढ़ा हुआ चिह्नित करें')}
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="ss-topbar-user">
              <Link to="/profile" className="ss-user-chip" title={t('Edit Profile', 'प्रोफ़ाइल बदलें')}>
                <div className="ss-avatar">{(user?.full_name || 'U').charAt(0).toUpperCase()}</div>
                <div className="ss-user-meta">
                  <div className="ss-user-name">{user?.full_name}</div>
                  <div className="ss-user-email">{user?.email}</div>
                </div>
              </Link>
              <button type="button" className="ss-btn ss-btn-outline ss-btn-sm" onClick={handleLogout}>
                {t('Sign Out', 'लॉग आउट')}
              </button>
            </div>
          </div>
        </header>

        <main className="ss-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
