import type {
  Budget,
  Category,
  ChallengeCatalogItem,
  DashboardSummary,
  ExpenseBreakdownItem,
  HealthResponse,
  IncomeSource,
  MonthlyReport,
  DailyReport,
  MonthlyTrendItem,
  NotificationItem,
  PaginatedTransactions,
  RecommendationHistory,
  SavingGoal,
  SavingRecommendation,
  TokenResponse,
  Transaction,
  User,
  UserChallengeItem,
  WeeklyReport,
  YearlyReport,
} from '../types/smartsave';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
export const TOKEN_KEY = 'smartsave_token';
export const USER_KEY = 'smartsave_user';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body && typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 401 && !path.startsWith('/auth/login') && !path.startsWith('/auth/register')) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    if (window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
  }

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const errBody = (await res.json()) as { detail?: string };
      if (errBody.detail) detail = errBody.detail;
    } catch {
      // ignore non-json error body
    }
    throw new ApiError(detail, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

function toQuery(params: Record<string, string | number | undefined | null>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') {
      sp.set(k, String(v));
    }
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

export const api = {
  health: () => request<HealthResponse>('/health'),

  // Auth & Profile
  register: (payload: {
    email: string;
    password: string;
    full_name: string;
    monthly_income: number;
    currency?: string;
  }) => request<TokenResponse>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),

  login: (payload: { email: string; password: string }) =>
    request<TokenResponse>('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),

  forgotPassword: (email: string) =>
    request<{ message: string; reset_token_preview?: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  resetPassword: (token: string, new_password: string) =>
    request<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, new_password }),
    }),

  me: () => request<User>('/auth/me'),

  updateProfile: (payload: {
    full_name?: string;
    monthly_income?: number;
    currency?: string;
    savings_target_percent?: number;
  }) => request<User>('/users/profile', { method: 'PUT', body: JSON.stringify(payload) }),

  // Categories & Income Sources
  getCategories: (type?: 'income' | 'expense') =>
    request<Category[]>(`/categories${toQuery({ type })}`),

  createCategory: (payload: { name: string; type: 'income' | 'expense'; color: string }) =>
    request<Category>('/categories', { method: 'POST', body: JSON.stringify(payload) }),

  getIncomeSources: () => request<IncomeSource[]>('/users/income-sources'),

  createIncomeSource: (payload: {
    name: string;
    source_type: string;
    expected_monthly_amount: number;
    is_recurring: boolean;
  }) => request<IncomeSource>('/users/income-sources', { method: 'POST', body: JSON.stringify(payload) }),

  deleteIncomeSource: (id: string) =>
    request<void>(`/users/income-sources/${id}`, { method: 'DELETE' }),

  // Transactions
  getTransactions: (filters: Record<string, string | number | undefined> = {}) =>
    request<PaginatedTransactions>(`/transactions${toQuery(filters)}`),

  createTransaction: (payload: {
    transaction_type: 'income' | 'expense';
    category_id?: string | null;
    amount: number;
    description?: string;
    merchant?: string;
    transaction_date: string;
    is_recurring?: boolean;
    recurrence_interval?: 'weekly' | 'monthly' | 'yearly' | null;
    payment_method?: string;
  }) => request<Transaction>('/transactions', { method: 'POST', body: JSON.stringify(payload) }),

  updateTransaction: (id: string, payload: Record<string, unknown>) =>
    request<Transaction>(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),

  deleteTransaction: (id: string) => request<void>(`/transactions/${id}`, { method: 'DELETE' }),

  // Dashboard
  getDashboardSummary: (month?: number, year?: number) =>
    request<DashboardSummary>(`/dashboard/summary${toQuery({ month, year })}`),

  getExpenseBreakdown: (month?: number, year?: number) =>
    request<ExpenseBreakdownItem[]>(`/dashboard/expense-breakdown${toQuery({ month, year })}`),

  getMonthlyTrends: (months = 6) =>
    request<MonthlyTrendItem[]>(`/dashboard/monthly-trends${toQuery({ months })}`),

  // Recommendations
  generateRecommendations: (month?: number, year?: number) =>
    request<SavingRecommendation[]>('/recommendations/generate', {
      method: 'POST',
      body: JSON.stringify({ month, year }),
    }),

  updateRecommendationStatus: (
    id: string,
    payload: {
      status: 'accepted' | 'rejected' | 'saved_for_later' | 'completed';
      reason?: string;
      rating?: number;
      actual_monthly_spend?: number;
    }
  ) =>
    request<SavingRecommendation>(`/recommendations/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getRecommendationHistory: () => request<RecommendationHistory>('/recommendations/history'),

  // Budgets
  getBudgets: (month?: number, year?: number) =>
    request<Budget[]>(`/budgets${toQuery({ month, year })}`),

  createBudget: (payload: {
    category_id: string | null;
    month: number;
    year: number;
    limit_amount: number;
    alert_threshold_percent: number;
  }) => request<Budget>('/budgets', { method: 'POST', body: JSON.stringify(payload) }),

  deleteBudget: (id: string) => request<void>(`/budgets/${id}`, { method: 'DELETE' }),

  // Saving Goals
  getGoals: () => request<SavingGoal[]>('/goals'),

  createGoal: (payload: {
    title: string;
    category: string;
    target_amount: number;
    current_amount: number;
    target_date: string;
  }) => request<SavingGoal>('/goals', { method: 'POST', body: JSON.stringify(payload) }),

  updateGoal: (id: string, payload: Record<string, unknown>) =>
    request<SavingGoal>(`/goals/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),

  deleteGoal: (id: string) => request<void>(`/goals/${id}`, { method: 'DELETE' }),

  // Reports & Exports
  getDailyReport: (target_date?: string) =>
    request<DailyReport>(`/reports/daily${toQuery({ target_date })}`),
  getWeeklyReport: () => request<WeeklyReport>('/reports/weekly'),
  getMonthlyReport: (month: number, year: number) =>
    request<MonthlyReport>(`/reports/monthly${toQuery({ month, year })}`),
  getYearlyReport: (year: number) => request<YearlyReport>(`/reports/yearly${toQuery({ year })}`),

  exportReport: async (format: 'csv' | 'pdf', year: number, month?: number): Promise<Blob> => {
    const token = localStorage.getItem(TOKEN_KEY);
    const res = await fetch(`${API_BASE}/reports/export${toQuery({ format, year, month })}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new ApiError('Export failed', res.status);
    return res.blob();
  },

  // Challenges & Notifications
  getChallenges: () =>
    request<{ available: ChallengeCatalogItem[]; my_challenges: UserChallengeItem[] }>('/challenges'),

  joinChallenge: (id: string) =>
    request<{ id: string }>(`/challenges/${id}/join`, { method: 'POST' }),

  updateUserChallenge: (
    userChallengeId: string,
    payload: { add_amount?: number; increment_streak?: boolean; mark_completed?: boolean }
  ) =>
    request<UserChallengeItem>(`/challenges/user/${userChallengeId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getNotifications: () => request<NotificationItem[]>('/notifications'),
  markNotificationRead: (id: string) =>
    request<{ id: string; is_read: boolean }>(`/notifications/${id}/read`, { method: 'PATCH' }),
};
