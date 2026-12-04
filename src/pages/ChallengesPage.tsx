import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { ChallengeCatalogItem, UserChallengeItem } from '../types/smartsave';
import { formatCurrency } from '../utils/format';

export function ChallengesPage() {
  const { user, t } = useAuth();
  const cur = user?.currency || 'INR';

  const [available, setAvailable] = useState<ChallengeCatalogItem[]>([]);
  const [myChallenges, setMyChallenges] = useState<UserChallengeItem[]>([]);
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    api.getChallenges().then((res) => {
      setAvailable(res.available);
      setMyChallenges(res.my_challenges);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const join = async (id: string) => {
    setError(null);
    try {
      await api.joinChallenge(id);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not join challenge.');
    }
  };

  const logProgress = async (id: string, complete: boolean) => {
    const amt = Number(amounts[id] || 0);
    await api.updateUserChallenge(id, {
      add_amount: amt > 0 ? amt : 0,
      increment_streak: true,
      mark_completed: complete,
    });
    setAmounts((p) => ({ ...p, [id]: '' }));
    load();
  };

  const completedCount = myChallenges.filter((c) => c.status === 'completed').length;

  return (
    <>
      <div className="ss-page-header">
        <div>
          <h1>{t('Saving Challenges', 'बचत चुनौतियाँ')}</h1>
          <p className="ss-page-subtitle">{t('Pick a fun challenge below to build daily saving habits.', 'रोज़ाना बचत की आदत बनाने के लिए नीचे से एक चुनौती चुनें।')}</p>
        </div>
        <span className="ss-badge ss-badge-primary">{t('Finished', 'पूर्ण')}: {completedCount}</span>
      </div>

      {error && <div className="ss-alert ss-alert-error">{error}</div>}

      <h3 style={{ marginTop: 0 }}>My Active &amp; Completed Challenges</h3>
      {myChallenges.length === 0 ? (
        <div className="ss-card ss-empty" style={{ marginBottom: '1.5rem' }}>
          You haven&apos;t joined a saving challenge yet. Pick one below to get started!
        </div>
      ) : (
        <div className="ss-grid-2">
          {myChallenges.map((uc) => (
            <div key={uc.id} className="ss-card">
              <div className="ss-actions" style={{ justifyContent: 'space-between' }}>
                <strong>{uc.title}</strong>
                <span className={`ss-badge ${uc.status === 'completed' ? 'ss-badge-success' : 'ss-badge-primary'}`}>
                  {uc.status}
                </span>
              </div>
              <p className="ss-meta" style={{ fontSize: '0.9rem', lineHeight: 1.5 }}>{uc.description}</p>
              <div className="ss-actions" style={{ justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.85rem' }}>
                <span>Streak: <strong>{uc.streak_days} days</strong></span>
                <span>Saved: <strong>{formatCurrency(uc.current_progress_amount, cur)}</strong></span>
                <span>Ends: {uc.end_date}</span>
              </div>
              {uc.status === 'active' && (
                <div className="ss-actions">
                  <input
                    type="number"
                    className="ss-input"
                    style={{ maxWidth: 120 }}
                    placeholder="₹ saved"
                    min={0}
                    value={amounts[uc.id] || ''}
                    onChange={(e) => setAmounts((p) => ({ ...p, [uc.id]: e.target.value }))}
                  />
                  <button type="button" className="ss-btn ss-btn-outline ss-btn-sm" onClick={() => logProgress(uc.id, false)}>
                    Log Check-in
                  </button>
                  <button type="button" className="ss-btn ss-btn-success ss-btn-sm" onClick={() => logProgress(uc.id, true)}>
                    Mark Complete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <h3>Available Saving Challenges</h3>
      <div className="ss-grid-2">
        {available.map((c) => (
          <div key={c.id} className="ss-card">
            <div className="ss-actions" style={{ justifyContent: 'space-between' }}>
              <strong>{c.title}</strong>
              <span className="ss-badge ss-badge-warning">{c.reward_points} pts</span>
            </div>
            <p className="ss-meta" style={{ fontSize: '0.9rem', lineHeight: 1.5 }}>{c.description}</p>
            <div className="ss-actions" style={{ justifyContent: 'space-between' }}>
              <span className="ss-meta">Duration: {c.duration_days} days</span>
              <button type="button" className="ss-btn ss-btn-primary ss-btn-sm" onClick={() => join(c.id)}>
                Join Challenge
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
