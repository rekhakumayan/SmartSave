import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { DashboardSummary, ExpenseBreakdownItem, MonthlyTrendItem } from '../types/smartsave';
import { formatCurrency } from '../utils/format';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export function DashboardPage() {
  const { user, lang, setLang, t } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [breakdown, setBreakdown] = useState<ExpenseBreakdownItem[]>([]);
  const [trends, setTrends] = useState<MonthlyTrendItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [welcomeMode, setWelcomeMode] = useState<'login' | 'register' | null>(() => {
    if (typeof sessionStorage === 'undefined') return null;
    const mode = sessionStorage.getItem('smartsave_welcome_mode');
    if (mode === 'login' || mode === 'register') {
      sessionStorage.removeItem('smartsave_welcome_mode');
      return mode;
    }
    return null;
  });

  useEffect(() => {
    Promise.all([
      api.getDashboardSummary(),
      api.getExpenseBreakdown(),
      api.getMonthlyTrends(6),
    ])
      .then(([s, b, tData]) => {
        setSummary(s);
        setBreakdown(b);
        setTrends(tData);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="ss-card ss-empty">{t('Loading your financial dashboard...', 'आपका डैशबोर्ड लोड हो रहा है...')}</div>;
  if (error) return <div className="ss-alert ss-alert-error">{error}</div>;
  if (!summary) return null;

  const cur = summary.currency;
  const firstName = (user?.full_name || 'Friend').split(' ')[0];

  return (
    <>
      {welcomeMode && (
        <div className="ss-modal-backdrop" onClick={() => setWelcomeMode(null)}>
          <div
            className="ss-modal-card ss-card"
            style={{ maxWidth: 520 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ss-rupee-strip" />
            <div className="ss-modal-body">
              <div className="ss-modal-emoji">
                {welcomeMode === 'register' ? '🎉🪙' : '👋✨'}
              </div>
              <h2 style={{ margin: '0 0 0.45rem', fontSize: '1.45rem' }}>
                {welcomeMode === 'register'
                  ? t(`Welcome to SmartSave, ${firstName}!`, `SmartSave में स्वागत है, ${firstName}!`)
                  : t(`Welcome back, ${firstName}!`, `वापसी पर स्वागत है, ${firstName}!`)}
              </h2>

              <div
                style={{
                  margin: '0.65rem 0 0.9rem',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '0.75rem',
                  background: 'var(--ss-surface-muted)',
                  border: '1px solid var(--ss-border)',
                }}
              >
                <div className="ss-meta" style={{ marginBottom: '0.45rem', fontWeight: 600 }}>
                  🌐 {t('Choose your language / अपनी भाषा चुनें', 'अपनी भाषा चुनें / Choose your language')}
                </div>
                <div className="ss-actions" style={{ justifyContent: 'center' }}>
                  <button
                    type="button"
                    className={`ss-btn ss-btn-sm ${lang === 'en' ? 'ss-btn-primary' : 'ss-btn-outline'}`}
                    onClick={() => setLang('en')}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    className={`ss-btn ss-btn-sm ${lang === 'hi' ? 'ss-btn-primary' : 'ss-btn-outline'}`}
                    onClick={() => setLang('hi')}
                  >
                    हिन्दी (Hindi)
                  </button>
                </div>
              </div>
              <p className="ss-meta" style={{ fontSize: '0.96rem', lineHeight: 1.55, marginBottom: '1.15rem' }}>
                {welcomeMode === 'register'
                  ? t(
                      'Your account is ready! Pick any step below to start tracking your Rupees (₹) and growing your savings:',
                      'आपका खाता तैयार है! अपने रुपये (₹) ट्रैक करने और बचत बढ़ाने के लिए नीचे से कोई भी विकल्प चुनें:'
                    )
                  : t(
                      'Great to see you again! What would you like to do right now?',
                      'आपको फिर से देखकर अच्छा लगा! अभी आप क्या करना चाहेंगे?'
                    )}
              </p>

              <div className="ss-stack" style={{ gap: '0.55rem', marginBottom: '1.25rem', textAlign: 'left' }}>
                <Link
                  to="/expenses"
                  className="ss-card ss-note-card ss-note-200"
                  style={{ padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  onClick={() => setWelcomeMode(null)}
                >
                  <span>
                    <strong>🧾 {t("Add Today's Expense", 'आज का खर्च जोड़ें')}</strong> —{' '}
                    {t('Log what you spent', 'आज का खर्च लिखें')}
                  </span>
                  <span>→</span>
                </Link>
                <Link
                  to="/budgets"
                  className="ss-card ss-note-card ss-note-100"
                  style={{ padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  onClick={() => setWelcomeMode(null)}
                >
                  <span>
                    <strong>🎯 {t('Set Monthly Budget', 'मासिक बजट तय करें')}</strong> —{' '}
                    {t('Avoid overspending', 'अतिरिक्त खर्च से बचें')}
                  </span>
                  <span>→</span>
                </Link>
                <Link
                  to="/recommendations"
                  className="ss-card ss-note-card ss-note-50"
                  style={{ padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  onClick={() => setWelcomeMode(null)}
                >
                  <span>
                    <strong>✨ {t('See Saving Tips', 'बचत सुझाव देखें')}</strong> —{' '}
                    {t('Find extra monthly savings', 'मासिक बचत के तरीके जानें')}
                  </span>
                  <span>→</span>
                </Link>
              </div>

              <button
                type="button"
                className="ss-btn ss-btn-primary"
                style={{ width: '100%' }}
                onClick={() => setWelcomeMode(null)}
              >
                {t("Let's Go to Overview 🚀", 'ओवरव्यू पर चलें 🚀')}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="ss-page-header">
        <div>
          <h1>{t('Overview', 'ओवरव्यू')}</h1>
          <p className="ss-page-subtitle">
            {t(
              'A quick look at your money this month — what came in, what you spent, and what you saved.',
              'इस महीने आपके पैसे का पूरा हिसाब — कितनी आय हुई, कितना खर्च हुआ और कितनी बचत हुई।'
            )}
          </p>
        </div>
        <div className="ss-actions">
          <Link to="/expenses" className="ss-btn ss-btn-outline">{t('+ Add Expense', '+ खर्च जोड़ें')}</Link>
          <Link to="/recommendations" className="ss-btn ss-btn-primary">{t('✨ See Saving Tips', '✨ बचत सुझाव देखें')}</Link>
        </div>
      </div>

      <div className="ss-grid-cards">
        <div className="ss-card ss-note-card ss-note-50 ss-stack" style={{ gap: '0.35rem' }}>
          <div className="ss-actions" style={{ justifyContent: 'space-between' }}>
            <span className="ss-meta" style={{ fontWeight: 600 }}>{t('Money In (Income)', 'कुल आय')}</span>
            <span className="ss-note-chip" style={{ background: 'var(--inr-50)' }}>₹</span>
          </div>
          <strong style={{ fontSize: '1.45rem' }}>{formatCurrency(summary.monthly_income, cur)}</strong>
          <span className="ss-meta">{t('Added this month', 'इस माह जोड़ी गई')}: {formatCurrency(summary.recorded_income, cur)}</span>
        </div>

        <div className="ss-card ss-note-card ss-note-200 ss-stack" style={{ gap: '0.35rem' }}>
          <div className="ss-actions" style={{ justifyContent: 'space-between' }}>
            <span className="ss-meta" style={{ fontWeight: 600 }}>{t('Money Spent', 'कुल खर्च')}</span>
            <span className="ss-note-chip" style={{ background: 'var(--inr-200)' }}>₹</span>
          </div>
          <strong className="expense" style={{ fontSize: '1.45rem' }}>
            {formatCurrency(summary.total_expenses, cur)}
          </strong>
          <span className="ss-meta">
            {summary.mom_expense_change_percent !== null
              ? `${t('Compared to last month', 'पिछले माह की तुलना में')}: ${summary.mom_expense_change_percent > 0 ? '+' : ''}${summary.mom_expense_change_percent}%`
              : t('Total spent this month', 'इस महीने का कुल खर्च')}
          </span>
        </div>

        <div className="ss-card ss-note-card ss-note-20 ss-stack" style={{ gap: '0.35rem' }}>
          <div className="ss-actions" style={{ justifyContent: 'space-between' }}>
            <span className="ss-meta" style={{ fontWeight: 600 }}>{t('Money Saved', 'कुल बचत')}</span>
            <span className="ss-note-chip" style={{ background: 'var(--inr-20)' }}>₹</span>
          </div>
          <strong className="income" style={{ fontSize: '1.45rem' }}>
            {formatCurrency(summary.current_savings, cur)}
          </strong>
          <span className="ss-meta">{t('You saved', 'आपने बचाया')} {summary.savings_percentage}%</span>
        </div>

        <div className="ss-card ss-note-card ss-note-100 ss-stack" style={{ gap: '0.35rem' }}>
          <div className="ss-actions" style={{ justifyContent: 'space-between' }}>
            <span className="ss-meta" style={{ fontWeight: 600 }}>{t('Budget Left', 'बचा हुआ बजट')}</span>
            <span className="ss-note-chip" style={{ background: 'var(--inr-100)' }}>₹</span>
          </div>
          <strong style={{ fontSize: '1.45rem' }}>{formatCurrency(summary.remaining_budget, cur)}</strong>
          <span className="ss-meta">{t('out of', 'कुल बजट')} {formatCurrency(summary.total_budget, cur)}</span>
        </div>

        <div className="ss-card ss-note-card ss-note-2000 ss-stack" style={{ gap: '0.35rem' }}>
          <div className="ss-actions" style={{ justifyContent: 'space-between' }}>
            <span className="ss-meta" style={{ fontWeight: 600 }}>{t('Top Spending', 'सबसे बड़ा खर्च')}</span>
            <span className="ss-note-chip" style={{ background: 'var(--inr-2000)' }}>₹</span>
          </div>
          <strong style={{ fontSize: '1.3rem' }}>{summary.highest_spending_category || t('None yet', 'अभी कोई नहीं')}</strong>
          <span className="ss-meta">{formatCurrency(summary.highest_spending_amount, cur)}</span>
        </div>
      </div>

      <div className="ss-grid-2">
        <div className="ss-card">
          <h3 style={{ margin: '0 0 0.5rem' }}>{t('Income vs Spending (Last 6 Months)', 'आय बनाम खर्च (पिछले 6 महीने)')}</h3>
          <div className="ss-chart-box">
            <Bar
              data={{
                labels: trends.map((tItem) => tItem.label),
                datasets: [
                  {
                    label: t('Income (₹)', 'आय (₹)'),
                    data: trends.map((tItem) => Number(tItem.income)),
                    backgroundColor: '#0891b2',
                    borderRadius: 6,
                  },
                  {
                    label: t('Expenses (₹)', 'खर्च (₹)'),
                    data: trends.map((tItem) => Number(tItem.expenses)),
                    backgroundColor: '#ea580c',
                    borderRadius: 6,
                  },
                ],
              }}
              options={{ responsive: true, maintainAspectRatio: false }}
            />
          </div>
        </div>

        <div className="ss-card">
          <h3 style={{ margin: '0 0 0.5rem' }}>{t('Where Your Money Went', 'आपका पैसा कहाँ खर्च हुआ')}</h3>
          {breakdown.length === 0 ? (
            <div className="ss-empty">
              {t('No expenses added yet this month. Click "+ Add Expense" above to start.', 'इस महीने अभी कोई खर्च नहीं जोड़ा गया है।')}
            </div>
          ) : (
            <div className="ss-chart-box">
              <Doughnut
                data={{
                  labels: breakdown.map((b) => b.category_name),
                  datasets: [
                    {
                      data: breakdown.map((b) => Number(b.amount)),
                      backgroundColor: breakdown.map((b) => b.color || '#6366F1'),
                    },
                  ],
                }}
                options={{ responsive: true, maintainAspectRatio: false }}
              />
            </div>
          )}
        </div>
      </div>

      <div className="ss-grid-2">
        <div className="ss-card">
          <div className="ss-actions" style={{ justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <h3 style={{ margin: 0 }}>{t('Saving Goal Progress', 'बचत लक्ष्य प्रगति')}</h3>
            <Link to="/goals" style={{ color: 'var(--ss-primary)', fontWeight: 600, fontSize: '0.85rem' }}>
              {t('Manage Goals →', 'लक्ष्य देखें →')}
            </Link>
          </div>
          <p className="ss-meta" style={{ fontSize: '0.92rem', marginBottom: '0.75rem' }}>
            {t('Saved', 'बचाया')} {formatCurrency(summary.goals_total_saved, cur)} /{' '}
            {formatCurrency(summary.goals_total_target, cur)} ({summary.goals_progress_percent}%)
          </p>
          <div className="ss-progress-track">
            <div className="ss-progress-fill success" style={{ width: `${summary.goals_progress_percent}%` }} />
          </div>
        </div>

        <div className="ss-card">
          <div className="ss-actions" style={{ justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <h3 style={{ margin: 0 }}>{t('Recent Transactions', 'हाल के लेन-देन')}</h3>
            <Link to="/expenses" style={{ color: 'var(--ss-primary)', fontWeight: 600, fontSize: '0.85rem' }}>
              {t('View All →', 'सभी देखें →')}
            </Link>
          </div>
          {summary.recent_transactions.length === 0 ? (
            <div className="ss-empty">{t('No transactions yet. Add your first income or expense!', 'अभी कोई लेन-देन नहीं है।')}</div>
          ) : (
            <div className="ss-stack" style={{ gap: '0.55rem' }}>
              {summary.recent_transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="ss-actions"
                  style={{
                    justifyContent: 'space-between',
                    padding: '0.5rem 0',
                    borderBottom: '1px solid var(--ss-border)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                      {tx.description || tx.merchant || tx.category_name}
                    </div>
                    <div className="ss-meta">
                      {tx.category_name} · {tx.transaction_date}
                    </div>
                  </div>
                  <strong className={tx.transaction_type === 'income' ? 'income' : 'expense'}>
                    {tx.transaction_type === 'income' ? '+' : '-'}
                    {formatCurrency(tx.amount, cur)}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
