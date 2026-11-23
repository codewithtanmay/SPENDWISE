export const STORAGE_KEYS = {
  transactions: 'spendwise-transactions-v1',
  budget: 'spendwise-budget-v1',
  theme: 'spendwise-theme-v1',
  categories: 'spendwise-categories-v1',
  budgetWasSet: 'spendwise-budget-was-set-v1',
};

export const EXPENSE_CATEGORIES = [
  'Food & Dining', 'Transportation', 'Education', 'Shopping', 'Entertainment',
  'Bills & Utilities', 'Hostel & Rent', 'Healthcare', 'Other',
];

export const INCOME_CATEGORIES = [
  'Allowance', 'Scholarship', 'Part-time Work', 'Gift', 'Refund', 'Other Income',
];

export const PAYMENT_METHODS = ['UPI', 'Cash', 'Debit Card', 'Credit Card', 'Bank Transfer', 'Other'];

export const CATEGORY_META = {
  'Food & Dining': { icon: '🍜', color: '#F59E0B' },
  Transportation: { icon: '🚌', color: '#0EA5E9' },
  Education: { icon: '📚', color: '#7C3AED' },
  Shopping: { icon: '🛍️', color: '#EC4899' },
  Entertainment: { icon: '🎬', color: '#8B5CF6' },
  'Bills & Utilities': { icon: '🧾', color: '#64748B' },
  'Hostel & Rent': { icon: '🏠', color: '#14B8A6' },
  Healthcare: { icon: '🩺', color: '#EF4444' },
  Other: { icon: '✨', color: '#94A3B8' },
  Allowance: { icon: '💸', color: '#16A34A' },
  Scholarship: { icon: '🎓', color: '#0D9488' },
  'Part-time Work': { icon: '💼', color: '#2563EB' },
  Gift: { icon: '🎁', color: '#DB2777' },
  Refund: { icon: '↩️', color: '#0891B2' },
  'Other Income': { icon: '➕', color: '#64748B' },
};

export const VIEW_META = {
  dashboard: { title: 'Dashboard', eyebrow: 'YOUR MONEY, MORE CLEARLY' },
  transactions: { title: 'Transactions', eyebrow: 'EVERY RUPEE, ACCOUNTED FOR' },
  budget: { title: 'Budget planner', eyebrow: 'MAKE YOUR MONEY GO FURTHER' },
  analytics: { title: 'Spending analytics', eyebrow: 'UNDERSTAND YOUR HABITS' },
  settings: { title: 'Settings', eyebrow: 'MAKE SPENDWISE YOUR OWN' },
};

export const BUDGET_PRESETS = [3000, 5000, 10000, 15000, 20000];
