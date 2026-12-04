import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Budget, Category, Transaction } from '../types/smartsave';
import { formatCurrency } from '../utils/format';

export function ExpensesPage() {
  const { user, t } = useAuth();
  const cur = user?.currency || 'INR';

  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [txDate, setTxDate] = useState(new Date().toISOString().slice(0, 10));
  const [merchant, setMerchant] = useState('');
  const [description, setDescription] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceInterval, setRecurrenceInterval] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');

  const [customCatName, setCustomCatName] = useState('');
  const [customCatColor, setCustomCatColor] = useState('#0EA5E9');

  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [budgetPopup, setBudgetPopup] = useState<Budget | null>(null);

  const loadCategories = useCallback(() => {
    api.getCategories('expense').then((cats) => {
      setCategories(cats);
      if (!categoryId && cats.length > 0) setCategoryId(cats[0].id);
    });
  }, [categoryId]);

  const loadExpenses = useCallback(() => {
    api
      .getTransactions({
        transaction_type: 'expense',
        search: search || undefined,
        category_id: filterCat || undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        page_size: 100,
      })
      .then((res) => {
        setTransactions(res.items);
        setTotalExpenses(Number(res.total_expenses));
      });
  }, [search, filterCat, startDate, endDate]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const saveExpense = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        transaction_type: 'expense' as const,
        category_id: categoryId || null,
        amount: Number(amount),
        transaction_date: txDate,
        merchant: merchant || undefined,
        description: description || undefined,
        payment_method: paymentMethod,
        is_recurring: isRecurring,
        recurrence_interval: isRecurring ? recurrenceInterval : null,
      };
      if (editingId) {
        await api.updateTransaction(editingId, payload);
        setMsg('Expense updated.');
      } else {
        await api.createTransaction(payload);
        setMsg('Expense recorded.');
      }

      const [yrStr, moStr] = txDate.split('-');
      const budgets = await api.getBudgets(Number(moStr), Number(yrStr));
      const matched = budgets.filter(
        (b) => b.category_id === null || b.category_id === (categoryId || null)
      );
      const exceeded = matched.find((b) => b.status === 'exceeded');
      const nearLimit = matched.find((b) => b.status === 'near_limit');
      if (exceeded || nearLimit) {
        setBudgetPopup(exceeded || nearLimit || null);
      }

      setEditingId(null);
      setAmount('');
      setMerchant('');
      setDescription('');
      setIsRecurring(false);
      loadExpenses();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save expense.');
    }
  };

  const addCategory = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.createCategory({ name: customCatName, type: 'expense', color: customCatColor });
      setCustomCatName('');
      loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create category.');
    }
  };

  return (
    <>
      <div className="ss-page-header">
        <div>
          <h1>{t('Add Expenses', 'खर्च जोड़ें')}</h1>
          <p className="ss-page-subtitle">{t('Write down what you spent so SmartSave can show where your money goes.', 'आपने जो खर्च किया है उसे लिखें ताकि SmartSave दिखा सके कि आपका पैसा कहाँ जा रहा है।')}</p>
        </div>
        <span className="ss-badge ss-badge-danger">
          {t('Total Spent', 'कुल खर्च')}: {formatCurrency(totalExpenses, cur)}
        </span>
      </div>

      {error && <div className="ss-alert ss-alert-error">{error}</div>}
      {msg && <div className="ss-alert ss-alert-success">{msg}</div>}

      {budgetPopup && (
        <div className="ss-modal-backdrop" onClick={() => setBudgetPopup(null)}>
          <div className="ss-modal-card ss-card" onClick={(e) => e.stopPropagation()}>
            <div className="ss-rupee-strip" />
            <div className="ss-modal-body">
              <div className="ss-modal-emoji">
                {budgetPopup.status === 'exceeded' ? '🚨💸' : '⚠️👀'}
              </div>
              <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.35rem' }}>
                {budgetPopup.status === 'exceeded'
                  ? t('Stop, stop, stop! Budget Alert! 🛑', 'रुको, रुको, रुको! बजट पार हो गया! 🛑')
                  : t('Whoa! Easy there, big spender!', 'अरे! थोड़ा संभलकर खर्च करें!')}
              </h2>
              <p className="ss-meta" style={{ fontSize: '0.96rem', lineHeight: 1.55, marginBottom: '1rem' }}>
                {budgetPopup.status === 'exceeded' ? (
                  <>
                    {t('Your wallet just yelled for help! You set a', 'आपका बटुआ मदद के लिए चिल्ला रहा है! आपने')}{' '}
                    <strong>{formatCurrency(budgetPopup.limit_amount, cur)}</strong>{' '}
                    {t('limit for', 'की सीमा तय की थी')}{' '}
                    <strong>{budgetPopup.category_name}</strong>{' '}
                    {t(", and now you've spent", 'के लिए, और अब आप')}{' '}
                    <strong className="expense">{formatCurrency(budgetPopup.spent_amount, cur)}</strong>{' '}
                    {t("— that's", 'खर्च कर चुके हैं — यानी बजट से')}{' '}
                    <strong className="expense">
                      {formatCurrency(Math.abs(budgetPopup.remaining_amount), cur)}
                    </strong>{' '}
                    {t('over budget! Put that UPI app down before your savings cry! 😭', 'ज़्यादा! अपनी बचत रोने से पहले UPI ऐप बंद कर दें! 😭')}
                  </>
                ) : (
                  <>
                    {t("You've already used", 'आपने पहले ही')}{' '}
                    <strong>{budgetPopup.utilization_percent}%</strong>{' '}
                    {t('of your', 'बजट उपयोग कर लिया है')} <strong>{budgetPopup.category_name}</strong> (
                    {formatCurrency(budgetPopup.spent_amount, cur)} /{' '}
                    {formatCurrency(budgetPopup.limit_amount, cur)}).{' '}
                    {t('Only', 'अब केवल')}{' '}
                    <strong>{formatCurrency(budgetPopup.remaining_amount, cur)}</strong>{' '}
                    {t('left — spend carefully!', 'बचे हैं — सोच-समझकर खर्च करें!')}
                  </>
                )}
              </p>
              <div className="ss-actions" style={{ justifyContent: 'center' }}>
                <button
                  type="button"
                  className="ss-btn ss-btn-outline"
                  onClick={() => setBudgetPopup(null)}
                >
                  {t("Okay, I'll behave 😅", 'ठीक है, अब संभलकर खर्च करूँगा 😅')}
                </button>
                <Link
                  to="/recommendations"
                  className="ss-btn ss-btn-primary"
                  onClick={() => setBudgetPopup(null)}
                >
                  {t('✨ Show Me How to Save', '✨ बचत करने के तरीके दिखाएँ')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="ss-grid-2">
        <div className="ss-card">
          <h3>{editingId ? t('Edit Expense', 'खर्च संपादित करें') : t('Add New Expense', 'नया खर्च जोड़ें')}</h3>
          <form onSubmit={saveExpense} className="ss-stack">
            <div className="ss-form-grid">
              <div className="ss-field">
                <label>{t('Category', 'श्रेणी')}</label>
                <select className="ss-select" required value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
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
                <label>{t('Merchant', 'दुकान / ऐप')}</label>
                <input type="text" className="ss-input" value={merchant} onChange={(e) => setMerchant(e.target.value)} placeholder="Swiggy, Amazon, Metro" />
              </div>
            </div>
            <div className="ss-form-grid">
              <div className="ss-field">
                <label>{t('Description', 'विवरण')}</label>
                <input type="text" className="ss-input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t('Lunch delivery or groceries', 'दोपहर का खाना या किराना')} />
              </div>
              <div className="ss-field">
                <label>{t('Payment Method', 'भुगतान का तरीका')}</label>
                <select className="ss-select" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                  <option value="UPI">UPI</option>
                  <option value="Card">Debit / Credit Card</option>
                  <option value="Cash">Cash</option>
                  <option value="NetBanking">NetBanking</option>
                </select>
              </div>
            </div>

            <div className="ss-actions">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.9rem' }}>
                <input type="checkbox" checked={isRecurring} onChange={(e) => setIsRecurring(e.target.checked)} />
                This repeats every month / week (like Netflix or gym)
              </label>
              {isRecurring && (
                <select
                  className="ss-select"
                  style={{ maxWidth: 160 }}
                  value={recurrenceInterval}
                  onChange={(e) => setRecurrenceInterval(e.target.value as 'weekly' | 'monthly' | 'yearly')}
                >
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              )}
            </div>

            <div className="ss-actions">
              <button type="submit" className="ss-btn ss-btn-primary">
                {editingId ? t('Update Expense', 'खर्च अपडेट करें') : t('+ Add Expense', '+ खर्च जोड़ें')}
              </button>
              {editingId && (
                <button type="button" className="ss-btn ss-btn-outline" onClick={() => setEditingId(null)}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="ss-card">
          <h3>{t('Add Your Own Category', 'अपनी श्रेणी जोड़ें')}</h3>
          <form onSubmit={addCategory} className="ss-stack">
            <div className="ss-form-grid">
              <div className="ss-field">
                <label>Category Name</label>
                <input type="text" className="ss-input" required minLength={2} value={customCatName} onChange={(e) => setCustomCatName(e.target.value)} placeholder="e.g. Pet Care, Gifts" />
              </div>
              <div className="ss-field">
                <label>Badge Color</label>
                <input type="color" className="ss-input" style={{ height: 40 }} value={customCatColor} onChange={(e) => setCustomCatColor(e.target.value)} />
              </div>
            </div>
            <button type="submit" className="ss-btn ss-btn-outline">+ Add Custom Category</button>
          </form>

          <div className="ss-actions" style={{ marginTop: '1rem' }}>
            {categories.map((c) => (
              <span key={c.id} className="ss-badge ss-badge-muted" style={{ borderLeft: `4px solid ${c.color}` }}>
                {c.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="ss-card">
        <div className="ss-form-grid" style={{ marginBottom: '1rem' }}>
          <input type="text" className="ss-input" placeholder="Search merchant or description..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="ss-select" value={filterCat} onChange={(e) => setFilterCat(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <input type="date" className="ss-input" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          <input type="date" className="ss-input" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          <button
            type="button"
            className="ss-btn ss-btn-outline ss-btn-sm"
            onClick={() => {
              setSearch('');
              setFilterCat('');
              setStartDate('');
              setEndDate('');
            }}
          >
            Reset
          </button>
        </div>

        {transactions.length === 0 ? (
          <div className="ss-empty">No expense transactions match the current filter.</div>
        ) : (
          <div className="ss-table-wrap">
            <table className="ss-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Merchant / Description</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>{tx.transaction_date}</td>
                    <td>
                      <span className="ss-badge ss-badge-muted" style={{ borderLeft: `4px solid ${tx.category_color || '#64748B'}` }}>
                        {tx.category_name}
                      </span>
                    </td>
                    <td>
                      <div>{tx.description || tx.merchant || '—'}</div>
                      {tx.is_recurring && <span className="ss-badge ss-badge-primary">Recurring ({tx.recurrence_interval})</span>}
                    </td>
                    <td>{tx.payment_method || '—'}</td>
                    <td><strong className="expense">-{formatCurrency(tx.amount, cur)}</strong></td>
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
                          setPaymentMethod(tx.payment_method || 'UPI');
                          setIsRecurring(tx.is_recurring);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="ss-btn ss-btn-danger ss-btn-sm"
                        onClick={async () => {
                          await api.deleteTransaction(tx.id);
                          setMsg('Expense deleted.');
                          loadExpenses();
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
