import { FormEvent, useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export function ProfilePage() {
  const { user, updateUser, t } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [monthlyIncome, setMonthlyIncome] = useState(Number(user?.monthly_income || 0));
  const [currency, setCurrency] = useState(user?.currency || 'INR');
  const [savingsTarget, setSavingsTarget] = useState(Number(user?.savings_target_percent || 20));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.me().then((u) => {
      updateUser(u);
      setFullName(u.full_name);
      setMonthlyIncome(Number(u.monthly_income));
      setCurrency(u.currency);
      setSavingsTarget(Number(u.savings_target_percent));
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setError(null);
    try {
      const updated = await api.updateProfile({
        full_name: fullName,
        monthly_income: Number(monthlyIncome),
        currency,
        savings_target_percent: Number(savingsTarget),
      });
      updateUser(updated);
      setMsg('Profile and financial preferences updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="ss-page-header">
        <div>
          <h1>{t('My Profile', 'मेरी प्रोफ़ाइल')}</h1>
          <p className="ss-page-subtitle">{t('Update your name, monthly income, currency, and how much you want to save.', 'अपना नाम, मासिक आय, मुद्रा और बचत लक्ष्य प्रतिशत अपडेट करें।')}</p>
        </div>
      </div>

      {msg && <div className="ss-alert ss-alert-success">{msg}</div>}
      {error && <div className="ss-alert ss-alert-error">{error}</div>}

      <div className="ss-card" style={{ maxWidth: 640 }}>
        <form onSubmit={save} className="ss-stack">
          <div className="ss-field">
            <label>{t('Full Name', 'पूरा नाम')}</label>
            <input type="text" className="ss-input" required minLength={2} value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div className="ss-form-grid">
            <div className="ss-field">
              <label>{t('Monthly Income', 'मासिक आय')}</label>
              <input type="number" className="ss-input" required min={0} value={monthlyIncome} onChange={(e) => setMonthlyIncome(Number(e.target.value))} />
            </div>
            <div className="ss-field">
              <label>{t('Currency', 'मुद्रा')}</label>
              <select className="ss-select" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
            <div className="ss-field">
              <label>{t('How much % of income to save?', 'आय का कितना % बचाना है?')}</label>
              <input type="number" className="ss-input" required min={0} max={100} value={savingsTarget} onChange={(e) => setSavingsTarget(Number(e.target.value))} />
            </div>
          </div>
          <button type="submit" className="ss-btn ss-btn-primary" disabled={saving}>
            {saving ? t('Saving...', 'सहेजा जा रहा है...') : t('Save Preferences', 'सहेजें')}
          </button>
        </form>
      </div>
    </>
  );
}
