export interface User {
  id: string;
  email: string;
  full_name: string;
  monthly_income: number;
  currency: string;
  savings_target_percent: number;
  financial_preferences: Record<string, unknown>;
  is_active: boolean;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface HealthResponse {
  status: string;
  service: string;
  environment: string;
  database: string;
  timestamp: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  icon: string;
  color: string;
  is_system: boolean;
}

export interface IncomeSource {
  id: string;
  name: string;
  source_type: string;
  expected_monthly_amount: number;
  is_recurring: boolean;
}

export interface Transaction {
  id: string;
  transaction_type: 'income' | 'expense';
  category_id: string | null;
  category_name: string | null;
  category_color: string | null;
  income_source_id: string | null;
  amount: number;
  description: string | null;
  merchant: string | null;
  transaction_date: string;
  is_recurring: boolean;
  recurrence_interval: 'weekly' | 'monthly' | 'yearly' | null;
  payment_method: string | null;
  created_at: string;
}

export interface PaginatedTransactions {
  items: Transaction[];
  total: number;
  page: number;
  page_size: number;
  total_income: number;
  total_expenses: number;
}

export interface DashboardSummary {
  month: number;
  year: number;
  currency: string;
  monthly_income: number;
  recorded_income: number;
  total_expenses: number;
  current_savings: number;
  savings_percentage: number;
  total_budget: number;
  remaining_budget: number;
  highest_spending_category: string | null;
  highest_spending_amount: number;
  mom_expense_change_percent: number | null;
  recent_transactions: Transaction[];
  goals_total_target: number;
  goals_total_saved: number;
  goals_progress_percent: number;
}

export interface ExpenseBreakdownItem {
  category_id: string | null;
  category_name: string;
  color: string;
  amount: number;
  percentage: number;
  transaction_count: number;
}

export interface MonthlyTrendItem {
  month: number;
  year: number;
  label: string;
  income: number;
  expenses: number;
  savings: number;
  savings_rate: number;
}

export interface Budget {
  id: string;
  category_id: string | null;
  category_name: string;
  category_color: string;
  month: number;
  year: number;
  limit_amount: number;
  spent_amount: number;
  remaining_amount: number;
  utilization_percent: number;
  alert_threshold_percent: number;
  status: 'on_track' | 'near_limit' | 'exceeded';
  recommendation_hint: string | null;
}

export interface SavingGoal {
  id: string;
  title: string;
  category: string;
  target_amount: number;
  current_amount: number;
  remaining_amount: number;
  target_date: string;
  monthly_contribution: number;
  recommended_monthly_plan: number;
  progress_percentage: number;
  months_remaining: number;
  feasibility: 'on_track' | 'stretch' | 'needs_adjustment' | 'completed';
  status: 'active' | 'completed' | 'paused';
}

export interface RecommendationTracking {
  baseline_monthly_spend: number;
  target_monthly_spend: number;
  actual_monthly_spend: number;
  estimated_savings: number;
  actual_savings: number;
  tracking_month: number;
  tracking_year: number;
}

export interface SavingRecommendation {
  id: string;
  rule_code: string;
  category_id: string | null;
  category_name: string | null;
  title: string;
  explanation: string;
  ai_summary: string | null;
  evidence: Record<string, unknown>;
  suggested_actions: string[];
  estimated_monthly_savings: number;
  estimated_annual_savings: number;
  priority: 'high' | 'medium' | 'low';
  difficulty: 'easy' | 'moderate' | 'challenging';
  confidence_score: number;
  status: 'pending' | 'accepted' | 'rejected' | 'saved_for_later' | 'completed';
  period_month: number;
  period_year: number;
  tracking: RecommendationTracking | null;
  created_at: string;
}

export interface RecommendationHistory {
  items: SavingRecommendation[];
  total_estimated_monthly_savings: number;
  total_actual_monthly_savings: number;
  accepted_count: number;
  completed_count: number;
}

export interface ChallengeCatalogItem {
  id: string;
  code: string;
  title: string;
  description: string;
  challenge_type: string;
  target_amount: number | null;
  target_reduction_percent: number | null;
  duration_days: number;
  reward_points: number;
}

export interface UserChallengeItem {
  id: string;
  challenge_id: string;
  title: string;
  description: string;
  challenge_type: string;
  target_amount: number | null;
  duration_days: number;
  reward_points: number;
  start_date: string;
  end_date: string;
  current_progress_amount: number;
  streak_days: number;
  status: 'active' | 'completed' | 'failed' | 'abandoned';
  completed_at: string | null;
}

export interface NotificationItem {
  id: string;
  notification_type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface DailyReport {
  date: string;
  total_income: number;
  total_expenses: number;
  net: number;
  category_breakdown: { category: string; amount: number }[];
  transactions: {
    id: string;
    type: 'income' | 'expense';
    category_name: string;
    description: string;
    amount: number;
  }[];
}

export interface WeeklyReport {
  start_date: string;
  end_date: string;
  total_income: number;
  total_expenses: number;
  net: number;
  daily_breakdown: { date: string; label: string; expenses: number }[];
  category_breakdown: { category: string; amount: number }[];
}

export interface MonthlyReport {
  month: number;
  year: number;
  currency: string;
  income: number;
  expenses: number;
  savings: number;
  savings_rate: number;
  prev_month_expenses: number;
  category_breakdown: {
    category_name: string;
    amount: number;
    percentage: number;
    transaction_count: number;
  }[];
  anomalies_detected: { category: string; amount: number; description: string; date: string }[];
}

export interface YearlyReport {
  year: number;
  currency: string;
  total_income: number;
  total_expenses: number;
  total_savings: number;
  monthly_breakdown: {
    month: number;
    label: string;
    income: number;
    expenses: number;
    savings: number;
  }[];
  category_summary: { category: string; amount: number }[];
}
