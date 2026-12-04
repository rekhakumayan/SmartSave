import { FormEvent, useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Budget, Category } from '../types/smartsave';
import { formatCurrency } from '../utils/format';

export function BudgetsPage() {
  const { user, t } = useAuth();
  const cur = user?.currency || 'INR';
  const now = new Date();

  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categoryId, setCategoryId] = useState('');
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [limitAmount, setLimitAmount] = useState(5000);
  const [threshold, setThreshold] = useState(80);
  const [error, setError] = useState<string | null>(null);

  const loadBudgets = () => api.getBudgets().then(setBudgets);

  useEffect(() => {
    api.getCategories('expense').then(setCategories);
    loadBudgets();
  }, []);

  const createBudget = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.createBudget({
        category_id: categoryId || null,
        month: Number(month),
        year: Number(year),
        limit_amount: Number(limitAmount),
        alert_threshold_percent: Number(threshold),
      });
      loadBudgets();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create budget.');
    }
  };

  return (
    <>
      <div className="ss-page-header">
        <div>
          <h1>{t('Monthly Budgets', 'मासिक बजट')}</h1>
          <p className="ss-page-subtitle">{t('Set a monthly spending limit so you get warned before overspending.', 'मासिक खर्च की सीमा तय करें ताकि ज़्यादा खर्च होने से पहले आपको चेतावनी मिल सके।')}</p>
        </div>
      </div>

      {error && <div className="ss-alert ss-alert-error">{error}</div>}

      <div className="ss-card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginTop: 0 }}>{t('Create Monthly Budget', 'नया मासिक बजट बनाएँ')}</h3>
        <form onSubmit={createBudget} className="ss-form-grid" style={{ alignItems: 'end' }}>
          <div className="ss-field">
            <label>{t('Category', 'श्रेणी')}</label>
            <select className="ss-select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">{t('All Expenses (Whole Month)', 'सभी खर्च (पूरा महीना)')}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="ss-field">
            <label>{t('Month', 'महीना')}</label>
            <input type="number" className="ss-input" min={1} max={12} required value={month} onChange={(e) => setMonth(Number(e.target.value))} />
          </div>
          <div className="ss-field">
            <label>{t('Year', 'साल')}</label>
            <input type="number" className="ss-input" min={2020} max={2035} required value={year} onChange={(e) => setYear(Number(e.target.value))} />
          </div>
          <div className="ss-field">
            <label>{t('Limit Amount', 'बजट सीमा')} ({cur})</label>
            <input type="number" className="ss-input" min={1} required value={limitAmount} onChange={(e) => setLimitAmount(Number(e.target.value))} />
          </div>
          <div className="ss-field">
            <label>{t('Warn Me At (%)', 'चेतावनी प्रतिशत (%)')}</label>
            <input type="number" className="ss-input" min={10} max={100} required value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
          </div>
          <button type="submit" className="ss-btn ss-btn-primary">{t('+ Save Budget', '+ बजट सहेजें')}</button>
        </form>
      </div>

      {budgets.length === 0 ? (
        <div className="ss-card ss-empty">No budgets configured yet. Create your first monthly budget above.</div>
      ) : (
        <div className="ss-grid-2">
          {budgets.map((b) => (
            <div key={b.id} className="ss-card">
              <div className="ss-actions" style={{ justifyContent: 'space-between' }}>
                <div>
                  <strong>{b.category_name}</strong>
                  <div className="ss-meta">{b.month}/{b.year} · Alert at {b.alert_threshold_percent}%</div>
                </div>
                <span
                  className={`ss-badge ${
                    b.status === 'on_track'
                      ? 'ss-badge-success'
                      : b.status === 'near_limit'
                      ? 'ss-badge-warning'
                      : 'ss-badge-danger'
                  }`}
                >
                  {b.status.replace('_', ' ')}
                </span>
              </div>

              <div className="ss-actions" style={{ justifyContent: 'space-between', margin: '0.85rem 0 0.45rem', fontSize: '0.9rem' }}>
                <span>Spent: <strong>{formatCurrency(b.spent_amount, cur)}</strong></span>
                <span>Limit: <strong>{formatCurrency(b.limit_amount, cur)}</strong></span>
              </div>

              <div className="ss-progress-track">
                <div
                  className={`ss-progress-fill ${b.status === 'near_limit' ? 'warning' : b.status === 'exceeded' ? 'danger' : ''}`}
                  style={{ width: `${Math.min(100, b.utilization_percent)}%` }}
                />
              </div>

              <div className="ss-actions" style={{ justifyContent: 'space-between', marginTop: '0.65rem', fontSize: '0.85rem' }}>
                <span className="ss-meta">
                  {b.remaining_amount >= 0 ? 'Remaining: ' : 'Over by: '}
                  <strong>{formatCurrency(Math.abs(b.remaining_amount), cur)}</strong> ({b.utilization_percent}%)
                </span>
                <button
                  type="button"
                  className="ss-btn ss-btn-danger ss-btn-sm"
                  onClick={async () => {
                    await api.deleteBudget(b.id);
                    loadBudgets();
                  }}
                >
                  Delete
                </button>
              </div>

              {b.recommendation_hint && (
                <p style={{ margin: '0.75rem 0 0', padding: '0.55rem 0.75rem', borderRadius: '0.55rem', background: 'var(--ss-warning-soft)', color: 'var(--ss-warning)', fontSize: '0.83rem' }}>
                  {b.recommendation_hint}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
