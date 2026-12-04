import { useEffect, useState } from 'react';
import { BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { DailyReport, MonthlyReport, WeeklyReport, YearlyReport } from '../types/smartsave';
import { formatCurrency } from '../utils/format';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export function ReportsPage() {
  const { user, t } = useAuth();
  const cur = user?.currency || 'INR';
  const now = new Date();

  const [mode, setMode] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily');
  const [targetDate, setTargetDate] = useState(now.toISOString().slice(0, 10));
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [daily, setDaily] = useState<DailyReport | null>(null);
  const [weekly, setWeekly] = useState<WeeklyReport | null>(null);
  const [monthly, setMonthly] = useState<MonthlyReport | null>(null);
  const [yearly, setYearly] = useState<YearlyReport | null>(null);

  useEffect(() => {
    if (mode === 'daily') {
      api.getDailyReport(targetDate).then(setDaily);
    } else if (mode === 'weekly') {
      api.getWeeklyReport().then(setWeekly);
    } else if (mode === 'monthly') {
      api.getMonthlyReport(month, year).then(setMonthly);
    } else {
      api.getYearlyReport(year).then(setYearly);
    }
  }, [mode, targetDate, month, year]);

  const download = async (format: 'csv' | 'pdf') => {
    const m = mode === 'monthly' ? month : undefined;
    const blob = await api.exportReport(format, year, m);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smartsave-report-${year}${m ? `-${m}` : ''}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  let labels: string[] = [];
  let datasets: { label: string; data: number[]; backgroundColor: string }[] = [];

  if (mode === 'daily' && daily) {
    labels = daily.category_breakdown.map((c) => c.category);
    datasets = [{ label: 'Spent Today (₹)', data: daily.category_breakdown.map((c) => c.amount), backgroundColor: '#ea580c' }];
  } else if (mode === 'weekly' && weekly) {
    labels = weekly.daily_breakdown.map((d) => d.label);
    datasets = [{ label: 'Daily Expenses (₹)', data: weekly.daily_breakdown.map((d) => d.expenses), backgroundColor: '#0891b2' }];
  } else if (mode === 'monthly' && monthly) {
    labels = monthly.category_breakdown.map((c) => c.category_name);
    datasets = [{ label: 'Category Spend (₹)', data: monthly.category_breakdown.map((c) => c.amount), backgroundColor: '#7c3aed' }];
  } else if (mode === 'yearly' && yearly) {
    labels = yearly.monthly_breakdown.map((m) => m.label);
    datasets = [
      { label: 'Income (₹)', data: yearly.monthly_breakdown.map((m) => m.income), backgroundColor: '#65a30d' },
      { label: 'Expenses (₹)', data: yearly.monthly_breakdown.map((m) => m.expenses), backgroundColor: '#ea580c' },
    ];
  }

  return (
    <>
      <div className="ss-page-header">
        <div>
          <h1>{t('Reports', 'रिपोर्ट्स')}</h1>
          <p className="ss-page-subtitle">{t('View daily, weekly, monthly, or yearly summaries and download PDF or Excel (CSV) files.', 'दैनिक, साप्ताहिक, मासिक या वार्षिक रिपोर्ट देखें और PDF या Excel (CSV) डाउनलोड करें।')}</p>
        </div>
        <div className="ss-actions">
          <button type="button" className="ss-btn ss-btn-outline" onClick={() => download('csv')}>{t('⬇ Export CSV', '⬇ CSV डाउनलोड')}</button>
          <button type="button" className="ss-btn ss-btn-primary" onClick={() => download('pdf')}>{t('⬇ Export PDF', '⬇ PDF डाउनलोड')}</button>
        </div>
      </div>

      <div className="ss-card ss-actions" style={{ justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div className="ss-actions">
          {([
            { id: 'daily', en: 'Daily', hi: 'दैनिक' },
            { id: 'weekly', en: 'Weekly', hi: 'साप्ताहिक' },
            { id: 'monthly', en: 'Monthly', hi: 'मासिक' },
            { id: 'yearly', en: 'Yearly', hi: 'वार्षिक' },
          ] as const).map((m) => (
            <button
              key={m.id}
              type="button"
              className={`ss-btn ${mode === m.id ? 'ss-btn-primary' : 'ss-btn-outline'}`}
              onClick={() => setMode(m.id)}
            >
              {t(m.en, m.hi)}
            </button>
          ))}
        </div>

        <div className="ss-actions">
          {mode === 'daily' && (
            <input type="date" className="ss-input" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
          )}
          {mode === 'monthly' && (
            <input type="number" className="ss-input" style={{ width: 90 }} min={1} max={12} value={month} onChange={(e) => setMonth(Number(e.target.value))} />
          )}
          {(mode === 'monthly' || mode === 'yearly') && (
            <input type="number" className="ss-input" style={{ width: 100 }} min={2020} max={2035} value={year} onChange={(e) => setYear(Number(e.target.value))} />
          )}
        </div>
      </div>

      {mode === 'daily' && daily && (
        <div className="ss-grid-cards">
          <div className="ss-card"><div className="ss-meta">Selected Date</div><strong>{daily.date}</strong></div>
          <div className="ss-card"><div className="ss-meta">Money In</div><strong className="income">{formatCurrency(daily.total_income, cur)}</strong></div>
          <div className="ss-card"><div className="ss-meta">Money Spent</div><strong className="expense">{formatCurrency(daily.total_expenses, cur)}</strong></div>
          <div className="ss-card"><div className="ss-meta">Money Left</div><strong>{formatCurrency(daily.net, cur)}</strong></div>
        </div>
      )}

      {mode === 'weekly' && weekly && (
        <div className="ss-grid-cards">
          <div className="ss-card"><div className="ss-meta">Period</div><strong>{weekly.start_date} → {weekly.end_date}</strong></div>
          <div className="ss-card"><div className="ss-meta">Weekly Income</div><strong>{formatCurrency(weekly.total_income, cur)}</strong></div>
          <div className="ss-card"><div className="ss-meta">Weekly Expenses</div><strong>{formatCurrency(weekly.total_expenses, cur)}</strong></div>
          <div className="ss-card"><div className="ss-meta">Money Left</div><strong>{formatCurrency(weekly.net, cur)}</strong></div>
        </div>
      )}

      {mode === 'monthly' && monthly && (
        <div className="ss-grid-cards">
          <div className="ss-card"><div className="ss-meta">Income</div><strong>{formatCurrency(monthly.income, cur)}</strong></div>
          <div className="ss-card"><div className="ss-meta">Expenses</div><strong>{formatCurrency(monthly.expenses, cur)}</strong></div>
          <div className="ss-card"><div className="ss-meta">Savings</div><strong>{formatCurrency(monthly.savings, cur)} ({monthly.savings_rate}%)</strong></div>
          <div className="ss-card"><div className="ss-meta">Previous Month Expenses</div><strong>{formatCurrency(monthly.prev_month_expenses, cur)}</strong></div>
        </div>
      )}

      {mode === 'yearly' && yearly && (
        <div className="ss-grid-cards">
          <div className="ss-card"><div className="ss-meta">Annual Income</div><strong>{formatCurrency(yearly.total_income, cur)}</strong></div>
          <div className="ss-card"><div className="ss-meta">Annual Expenses</div><strong>{formatCurrency(yearly.total_expenses, cur)}</strong></div>
          <div className="ss-card"><div className="ss-meta">Annual Savings</div><strong>{formatCurrency(yearly.total_savings, cur)}</strong></div>
        </div>
      )}

      <div className="ss-card" style={{ marginBottom: mode === 'daily' ? '1.5rem' : 0 }}>
        <h3 style={{ marginTop: 0 }}>Visual Breakdown</h3>
        {labels.length === 0 ? (
          <div className="ss-empty">No spending data recorded for this period yet.</div>
        ) : (
          <div className="ss-chart-box" style={{ height: 300 }}>
            <Bar data={{ labels, datasets }} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        )}
      </div>

      {mode === 'daily' && daily && (
        <div className="ss-card">
          <h3 style={{ marginTop: 0 }}>Entries on {daily.date}</h3>
          {daily.transactions.length === 0 ? (
            <div className="ss-empty">No income or expenses recorded on this day.</div>
          ) : (
            <div className="ss-table-wrap">
              <table className="ss-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {daily.transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td>
                        <span className={`ss-badge ${tx.type === 'income' ? 'ss-badge-success' : 'ss-badge-danger'}`}>
                          {tx.type}
                        </span>
                      </td>
                      <td>{tx.category_name}</td>
                      <td>{tx.description}</td>
                      <td>
                        <strong className={tx.type === 'income' ? 'income' : 'expense'}>
                          {tx.type === 'income' ? '+' : '-'}
                          {formatCurrency(tx.amount, cur)}
                        </strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </>
  );
}
