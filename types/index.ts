export type Transaction = {
  id: string;
  user_id: string;
  amount: number;
  type: 'income' | 'expense';
  category_id: string | null;
  note: string | null;
  date: string;
  created_at: string;
};

export type Category = {
  id: string;
  user_id: string | null;
  name: string;
  type: 'income' | 'expense';
};

export type Budget = {
  id: string;
  user_id: string;
  category_id: string | null;
  monthly_limit: number;
  created_at: string;
};

export type Insight = {
  id: string;
  user_id: string;
  content: string;
  model: string | null;
  prompt_version: string | null;
  period_start: string | null;
  period_end: string | null;
  created_at: string;
};
