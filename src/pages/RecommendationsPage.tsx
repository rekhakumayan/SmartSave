import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { RecommendationHistory, SavingRecommendation } from '../types/smartsave';
import { formatCurrency } from '../utils/format';

export function RecommendationsPage() {
  const { user, t } = useAuth();
  const cur = user?.currency || 'INR';

  const [history, setHistory] = useState<RecommendationHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = () => {
    setLoading(true);
    api
      .getRecommendationHistory()
      .then(setHistory)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load recommendations.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const generate = async () => {
    setGenerating(true);
    setError(null);
    try {
      await api.generateRecommendations();
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate recommendations.');
    } finally {
      setGenerating(false);
    }
  };

  const updateStatus = async (
    rec: SavingRecommendation,
    status: 'accepted' | 'rejected' | 'saved_for_later' | 'completed'
  ) => {
    try {
      await api.updateRecommendationStatus(rec.id, { status });
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update recommendation.');
    }
  };

  const recs = history?.items || [];

  return (
    <>
      <div className="ss-page-header">
        <div>
          <h1>{t('Smart Saving Tips', 'स्मार्ट बचत सुझाव')}</h1>
          <p className="ss-page-subtitle">
            {t(
              'Click the button on the right to check your spending and get easy ways to save more money.',
              'अपने खर्च की जाँच करने और पैसे बचाने के आसान तरीके पाने के लिए दाईं ओर बटन दबाएँ।'
            )}
          </p>
        </div>
        <button type="button" className="ss-btn ss-btn-primary" disabled={generating} onClick={generate}>
          {generating ? t('Checking your spending...', 'जाँच हो रही है...') : t('✨ Find Ways to Save', '✨ बचत के तरीके खोजें')}
        </button>
      </div>

      {error && <div className="ss-alert ss-alert-error">{error}</div>}

      {history && (
        <div className="ss-grid-cards">
          <div className="ss-card">
            <div className="ss-meta">{t('You Can Save / Month', 'मासिक संभावित बचत')}</div>
            <strong className="income" style={{ fontSize: '1.35rem' }}>
              {formatCurrency(history.total_estimated_monthly_savings, cur)}
            </strong>
          </div>
          <div className="ss-card">
            <div className="ss-meta">{t('Money Actually Saved', 'वास्तविक बचत')}</div>
            <strong style={{ fontSize: '1.35rem' }}>
              {formatCurrency(history.total_actual_monthly_savings, cur)}
            </strong>
          </div>
          <div className="ss-card">
            <div className="ss-meta">{t('Tips You Joined', 'अपनाए गए सुझाव')}</div>
            <strong style={{ fontSize: '1.35rem' }}>{history.accepted_count}</strong>
          </div>
          <div className="ss-card">
            <div className="ss-meta">{t('Tips Finished', 'पूरे किए गए सुझाव')}</div>
            <strong style={{ fontSize: '1.35rem' }}>{history.completed_count}</strong>
          </div>
        </div>
      )}

      {loading ? (
        <div className="ss-card ss-empty">{t('Loading saving tips...', 'बचत सुझाव लोड हो रहे हैं...')}</div>
      ) : recs.length === 0 ? (
        <div className="ss-card ss-empty">
          <h3>{t('No saving tips yet', 'अभी कोई बचत सुझाव नहीं है')}</h3>
          <p className="ss-meta">
            {t(
              'First add a few expenses (like Food, Shopping, or Travel) in Add Expenses, then click Find Ways to Save above.',
              'पहले "खर्च जोड़ें" में कुछ खर्च लिखें (जैसे खाना, शॉपिंग, यात्रा), फिर ऊपर "बचत के तरीके खोजें" दबाएँ।'
            )}
          </p>
        </div>
      ) : (
        <div className="ss-stack" style={{ gap: '1.15rem' }}>
          {recs.map((rec) => (
            <div key={rec.id} className="ss-card">
              <div className="ss-actions" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="ss-actions" style={{ marginBottom: '0.5rem' }}>
                    <span
                      className={`ss-badge ${
                        rec.priority === 'high'
                          ? 'ss-badge-danger'
                          : rec.priority === 'medium'
                          ? 'ss-badge-warning'
                          : 'ss-badge-primary'
                      }`}
                    >
                      {rec.priority} priority
                    </span>
                    <span className="ss-badge ss-badge-muted">{rec.difficulty}</span>
                    {rec.category_name && <span className="ss-badge ss-badge-muted">{rec.category_name}</span>}
                    <span className="ss-badge ss-badge-success">
                      Confidence {(rec.confidence_score * 100).toFixed(0)}%
                    </span>
                  </div>
                  <h3 style={{ margin: 0 }}>{rec.title}</h3>
                </div>

                <div style={{ textAlign: 'right', background: 'var(--ss-success-soft)', color: 'var(--ss-success)', padding: '0.5rem 0.9rem', borderRadius: '0.75rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                    +{formatCurrency(rec.estimated_monthly_savings, cur)}/mo
                  </div>
                  <div style={{ fontSize: '0.78rem' }}>
                    {formatCurrency(rec.estimated_annual_savings, cur)}/yr est.
                  </div>
                </div>
              </div>

              <p className="ss-meta" style={{ fontSize: '0.93rem', lineHeight: 1.55, margin: '0.85rem 0' }}>
                {rec.ai_summary || rec.explanation}
              </p>

              <div className="ss-grid-2" style={{ padding: '0.9rem', background: 'var(--ss-surface-muted)', borderRadius: '0.75rem', border: '1px solid var(--ss-border)', marginBottom: '0.85rem' }}>
                <div>
                  <strong style={{ fontSize: '0.88rem' }}>What You Can Do</strong>
                  <ul style={{ margin: '0.45rem 0 0', paddingLeft: '1.1rem', fontSize: '0.88rem' }}>
                    {rec.suggested_actions.map((act) => (
                      <li key={act}>{act}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <strong style={{ fontSize: '0.88rem' }}>Why We Suggest This</strong>
                  <div className="ss-form-grid" style={{ marginTop: '0.45rem', gap: '0.45rem' }}>
                    {Object.entries(rec.evidence || {})
                      .filter(([, v]) => typeof v !== 'object' || v === null)
                      .slice(0, 6)
                      .map(([k, v]) => (
                        <div key={k} style={{ fontSize: '0.8rem' }}>
                          <div className="ss-meta" style={{ textTransform: 'capitalize' }}>
                            {k.replace(/_/g, ' ')}
                          </div>
                          <strong>{String(v ?? '—')}</strong>
                        </div>
                      ))}
                  </div>
                </div>
              </div>

              {rec.tracking && (
                <div className="ss-actions" style={{ padding: '0.65rem 0.9rem', borderRadius: '0.65rem', background: 'var(--ss-primary-soft)', color: 'var(--ss-primary)', fontSize: '0.85rem', marginBottom: '0.85rem' }}>
                  <span>Baseline: {formatCurrency(rec.tracking.baseline_monthly_spend, cur)}</span>
                  <span>Target: {formatCurrency(rec.tracking.target_monthly_spend, cur)}</span>
                  <span>Actual Spend: {formatCurrency(rec.tracking.actual_monthly_spend, cur)}</span>
                  <strong>Actual Saved: {formatCurrency(rec.tracking.actual_savings, cur)}</strong>
                </div>
              )}

              <div className="ss-actions" style={{ justifyContent: 'space-between', paddingTop: '0.85rem', borderTop: '1px solid var(--ss-border)' }}>
                <span className="ss-badge ss-badge-primary">Status: {rec.status}</span>
                <div className="ss-actions">
                  <button type="button" className="ss-btn ss-btn-primary ss-btn-sm" onClick={() => updateStatus(rec, 'accepted')}>
                    Try This Tip
                  </button>
                  <button type="button" className="ss-btn ss-btn-success ss-btn-sm" onClick={() => updateStatus(rec, 'completed')}>
                    Done
                  </button>
                  <button type="button" className="ss-btn ss-btn-outline ss-btn-sm" onClick={() => updateStatus(rec, 'saved_for_later')}>
                    Save for Later
                  </button>
                  <button type="button" className="ss-btn ss-btn-danger ss-btn-sm" onClick={() => updateStatus(rec, 'rejected')}>
                    Skip
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
