import { FormEvent, useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { SavingGoal } from '../types/smartsave';
import { formatCurrency } from '../utils/format';

export function GoalsPage() {
  const { user, t } = useAuth();
  const cur = user?.currency || 'INR';
  const defaultDate = new Date(new Date().getFullYear(), new Date().getMonth() + 6, 15)
    .toISOString()
    .slice(0, 10);

  const [goals, setGoals] = useState<SavingGoal[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('emergency_fund');
  const [targetAmount, setTargetAmount] = useState(50000);
  const [currentAmount, setCurrentAmount] = useState(0);
  const [targetDate, setTargetDate] = useState(defaultDate);
  const [contributions, setContributions] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const loadGoals = () => api.getGoals().then(setGoals);

  useEffect(() => {
    loadGoals();
  }, []);

  const createGoal = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.createGoal({
        title,
        category,
        target_amount: Number(targetAmount),
        current_amount: Number(currentAmount),
        target_date: targetDate,
      });
      setTitle('');
      setCurrentAmount(0);
      loadGoals();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create goal.');
    }
  };

  const contribute = async (id: string) => {
    const amt = Number(contributions[id] || 0);
    if (amt <= 0) return;
    await api.updateGoal(id, { add_contribution: amt });
    setContributions((prev) => ({ ...prev, [id]: '' }));
    loadGoals();
  };

  return (
    <>
      <div className="ss-page-header">
        <div>
          <h1>{t('Saving Goals', 'बचत लक्ष्य')}</h1>
          <p className="ss-page-subtitle">
            {t(
              "Set a target you want to save for, and we'll show how much to put aside each month.",
              'जिस चीज़ के लिए बचत करनी है उसका लक्ष्य तय करें, और देखें हर महीने कितने ₹ अलग रखने हैं।'
            )}
          </p>
        </div>
      </div>

      {error && <div className="ss-alert ss-alert-error">{error}</div>}

      <div className="ss-card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginTop: 0 }}>{t('Create Saving Goal', 'नया बचत लक्ष्य बनाएँ')}</h3>
        <form onSubmit={createGoal} className="ss-form-grid" style={{ alignItems: 'end' }}>
          <div className="ss-field">
            <label>{t('Goal Name', 'लक्ष्य का नाम')}</label>
            <input type="text" className="ss-input" required minLength={2} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('Buy a Laptop / Emergency Fund', 'लैपटॉप खरीदें / इमरजेंसी फंड')} />
          </div>
          <div className="ss-field">
            <label>{t('Category', 'श्रेणी')}</label>
            <select className="ss-select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="emergency_fund">{t('Emergency Fund', 'इमरजेंसी फंड')}</option>
              <option value="laptop">{t('Buy a Laptop', 'लैपटॉप खरीदें')}</option>
              <option value="vehicle">{t('Purchase a Vehicle', 'वाहन खरीदें')}</option>
              <option value="education">{t('Higher Education', 'उच्च शिक्षा')}</option>
              <option value="vacation">{t('Vacation', 'यात्रा / छुट्टी')}</option>
              <option value="personal">{t('Personal Savings', 'व्यक्तिगत बचत')}</option>
            </select>
          </div>
          <div className="ss-field">
            <label>{t('Target Amount', 'लक्ष्य राशि')} ({cur})</label>
            <input type="number" className="ss-input" required min={1} value={targetAmount} onChange={(e) => setTargetAmount(Number(e.target.value))} />
          </div>
          <div className="ss-field">
            <label>{t('Already Saved', 'पहले से बचाए गए')} ({cur})</label>
            <input type="number" className="ss-input" required min={0} value={currentAmount} onChange={(e) => setCurrentAmount(Number(e.target.value))} />
          </div>
          <div className="ss-field">
            <label>{t('Target Date', 'लक्ष्य तारीख')}</label>
            <input type="date" className="ss-input" required value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
          </div>
          <button type="submit" className="ss-btn ss-btn-primary">{t('+ Add Goal', '+ लक्ष्य जोड़ें')}</button>
        </form>
      </div>

      {goals.length === 0 ? (
        <div className="ss-card ss-empty">No saving goals yet. Create your first goal above!</div>
      ) : (
        <div className="ss-grid-2">
          {goals.map((g) => (
            <div key={g.id} className="ss-card">
              <div className="ss-actions" style={{ justifyContent: 'space-between' }}>
                <div>
                  <strong>{g.title}</strong>
                  <div className="ss-meta" style={{ textTransform: 'capitalize' }}>
                    {g.category.replace('_', ' ')} · Target {g.target_date}
                  </div>
                </div>
                <span
                  className={`ss-badge ${
                    g.feasibility === 'on_track' || g.feasibility === 'completed'
                      ? 'ss-badge-success'
                      : g.feasibility === 'stretch'
                      ? 'ss-badge-warning'
                      : 'ss-badge-danger'
                  }`}
                >
                  {g.feasibility.replace('_', ' ')}
                </span>
              </div>

              <div className="ss-actions" style={{ justifyContent: 'space-between', margin: '0.85rem 0 0.45rem', fontSize: '0.9rem' }}>
                <span>Saved: <strong>{formatCurrency(g.current_amount, cur)}</strong></span>
                <span>Target: <strong>{formatCurrency(g.target_amount, cur)}</strong></span>
              </div>

              <div className="ss-progress-track">
                <div className="ss-progress-fill success" style={{ width: `${g.progress_percentage}%` }} />
              </div>

              <div className="ss-actions" style={{ justifyContent: 'space-between', margin: '0.75rem 0', padding: '0.55rem 0.75rem', borderRadius: '0.55rem', background: 'var(--ss-surface-muted)', fontSize: '0.84rem' }}>
                <span>Progress: <strong>{g.progress_percentage}%</strong> ({g.months_remaining} mo left)</span>
                <span>Save <strong>{formatCurrency(g.recommended_monthly_plan, cur)}/mo</strong> to reach goal</span>
              </div>

              <div className="ss-actions">
                {g.status !== 'completed' && (
                  <>
                    <input
                      type="number"
                      className="ss-input"
                      style={{ maxWidth: 140 }}
                      placeholder="Add ₹"
                      min={1}
                      value={contributions[g.id] || ''}
                      onChange={(e) => setContributions((p) => ({ ...p, [g.id]: e.target.value }))}
                    />
                    <button type="button" className="ss-btn ss-btn-primary ss-btn-sm" onClick={() => contribute(g.id)}>
                      + Log Saving
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="ss-btn ss-btn-danger ss-btn-sm"
                  onClick={async () => {
                    await api.deleteGoal(g.id);
                    loadGoals();
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
