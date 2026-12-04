import { FormEvent, useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Category, IncomeSource, Transaction } from '../types/smartsave';
import { formatCurrency } from '../utils/format';

export function IncomePage() {
  const { user, t } = useAuth();
  const cur = user?.currency || 'INR';

  const [categories, setCategories] = useState<Category[]>([]);
  const [sources, setSources] = useState<IncomeSource[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [txDate, setTxDate] = useState(new Date().toISOString().slice(0, 10));
  const [merchant, setMerchant] = useState('');
  const [description, setDescription] = useState('');

  const [sourceName, setSourceName] = useState('');
  const [sourceType, setSourceType] = useState('salary');
  const [expectedAmt, setExpectedAmt] = useState('');

  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadIncome = () => {
    api.getTransactions({ transaction_type: 'income', page_size: 50 }).then((res) => {
      setTransactions(res.items);
      setTotalIncome(Number(res.total_income));
    });
  };

  const loadSources = () => api.getIncomeSources().then(setSources);

  useEffect(() => {
    api.getCategories('income').then(setCategories);
    loadSources();
    loadIncome();
  }, []);

  const resetTxForm = () => {
    setEditingId(null);
    setCategoryId('');
    setAmount('');
    setTxDate(new Date().toISOString().slice(0, 10));
    setMerchant('');
    setDescription('');
  };

  const saveIncome = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        transaction_type: 'income' as const,
        category_id: categoryId || null,
        amount: Number(amount),
        transaction_date: txDate,
        merchant: merchant || undefined,
        description: description || undefined,
      };
      if (editingId) {
        await api.updateTransaction(editingId, payload);
        setMsg('Income updated.');
      } else {
        await api.createTransaction(payload);
        setMsg('Income recorded.');
      }
      resetTxForm();
      loadIncome();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save income.');
    }
  };

  const addSource = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.createIncomeSource({
        name: sourceName,
        source_type: sourceType,
        expected_monthly_amount: Number(expectedAmt || 0),
        is_recurring: true,
      });
      setSourceName('');
      setExpectedAmt('');
      loadSources();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add income source.');
    }
  };

  return (
    <>
      <div className="ss-page-header">
        <div>
          <h1>{t('Add Income', 'आय जोड़ें')}</h1>
          <p className="ss-page-subtitle">{t('Add your salary, freelance pay, or any money you earned.', 'अपनी सैलरी, फ्रीलांस या कोई भी कमाई यहाँ जोड़ें।')}</p>
        </div>
        <span className="ss-badge ss-badge-success">
          {t('Total Added', 'कुल आय')}: {formatCurrency(totalIncome, cur)}
        </span>
      </div>

      {error && <div className="ss-alert ss-alert-error">{error}</div>}
      {msg && <div className="ss-alert ss-alert-success">{msg}</div>}

      <div className="ss-grid-2">
        <div className="ss-card">
          <h3>{editingId ? t('Edit Income Transaction', 'आय संपादित करें') : t('Record Income', 'नई आय दर्ज करें')}</h3>
          <form onSubmit={saveIncome} className="ss-stack">
            <div className="ss-form-grid">
              <div className="ss-field">
                <label>{t('Category', 'श्रेणी')}</label>
                <select className="ss-select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  <option value="">{t('Select category', 'श्रेणी चुनें')}</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="ss-field">
                <label>{t('Amount', 'राशि')} ({cur})</label>
                <input type="number" className="ss-input" required min="1" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
              </div>
              <div className="ss-field">
                <label>{t('Date', 'तारीख')}</label>
                <input type="date" className="ss-input" required value={txDate} onChange={(e) => setTxDate(e.target.value)} />
              </div>
              <div className="ss-field">
                <label>{t('Source / Payer', 'स्रोत / कंपनी')}</label>
                <input type="text" className="ss-input" value={merchant} onChange={(e) => setMerchant(e.target.value)} placeholder={t('Employer / Client', 'कंपनी / ग्राहक')} />
              </div>
            </div>
            <div className="ss-field">
              <label>{t('Description', 'विवरण')}</label>
              <input type="text" className="ss-input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t('Monthly salary or project payout', 'मासिक वेतन या प्रोजेक्ट भुगतान')} />
            </div>
            <div className="ss-actions">
              <button type="submit" className="ss-btn ss-btn-primary">
                {editingId ? t('Update Income', 'आय अपडेट करें') : t('+ Add Income', '+ आय जोड़ें')}
              </button>
              {editingId && (
                <button type="button" className="ss-btn ss-btn-outline" onClick={resetTxForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="ss-card">
          <h3>{t('Regular Monthly Income', 'नियमित मासिक आय')}</h3>
          <form onSubmit={addSource} className="ss-stack">
            <div className="ss-form-grid">
              <div className="ss-field">
                <label>Source Name</label>
                <input type="text" className="ss-input" required value={sourceName} onChange={(e) => setSourceName(e.target.value)} placeholder="Primary Salary" />
              </div>
              <div className="ss-field">
                <label>Type</label>
                <select className="ss-select" value={sourceType} onChange={(e) => setSourceType(e.target.value)}>
                  <option value="salary">Salary</option>
                  <option value="freelance">Freelance</option>
                  <option value="business">Business</option>
                  <option value="investment">Investment</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="ss-field">
                <label>Expected Monthly (₹)</label>
                <input type="number" className="ss-input" min="0" value={expectedAmt} onChange={(e) => setExpectedAmt(e.target.value)} />
              </div>
            </div>
            <button type="submit" className="ss-btn ss-btn-outline">+ Add Income Source</button>
          </form>

          <div className="ss-stack" style={{ marginTop: '1rem', gap: '0.55rem' }}>
            {sources.length === 0 ? (
              <p className="ss-meta">No recurring income sources configured yet.</p>
            ) : (
              sources.map((s) => (
                <div key={s.id} className="ss-actions" style={{ justifyContent: 'space-between', padding: '0.6rem', borderRadius: '0.6rem', background: 'var(--ss-surface-muted)', border: '1px solid var(--ss-border)' }}>
                  <div>
                    <strong>{s.name}</strong>
                    <div className="ss-meta">{s.source_type} · {formatCurrency(s.expected_monthly_amount, cur)}/mo</div>
                  </div>
                  <button
                    type="button"
                    className="ss-btn ss-btn-danger ss-btn-sm"
                    onClick={async () => {
                      await api.deleteIncomeSource(s.id);
                      loadSources();
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="ss-card">
        <h3>{t('Income History', 'आय का इतिहास')}</h3>
        {transactions.length === 0 ? (
          <div className="ss-empty">{t('No income transactions recorded yet.', 'अभी तक कोई आय दर्ज नहीं की गई है।')}</div>
        ) : (
          <div className="ss-table-wrap">
            <table className="ss-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Source / Description</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>{tx.transaction_date}</td>
                    <td><span className="ss-badge ss-badge-success">{tx.category_name}</span></td>
                    <td>{tx.description || tx.merchant || '—'}</td>
                    <td><strong className="income">+{formatCurrency(tx.amount, cur)}</strong></td>
                    <td className="ss-actions">
                      <button
                        type="button"
                        className="ss-btn ss-btn-outline ss-btn-sm"
                        onClick={() => {
                          setEditingId(tx.id);
                          setCategoryId(tx.category_id || '');
                          setAmount(String(tx.amount));
                          setTxDate(tx.transaction_date);
                          setMerchant(tx.merchant || '');
                          setDescription(tx.description || '');
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="ss-btn ss-btn-danger ss-btn-sm"
                        onClick={async () => {
                          await api.deleteTransaction(tx.id);
                          setMsg('Income transaction deleted.');
                          loadIncome();
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
