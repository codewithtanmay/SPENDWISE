import { CATEGORY_META } from './config.js';
import { currentMonthKey, localDateISO } from './utils.js';

export function getMonthTransactions(transactions, month = currentMonthKey()) {
  return transactions.filter((transaction) => String(transaction.date || '').slice(0, 7) === month);
}

export function calculateTotals(transactions) {
  const totals = { income: 0, expenses: 0 };
  for (const transaction of transactions) {
    const amount = Number(transaction.amount) || 0;
    if (transaction.type === 'income') totals.income += amount;
    if (transaction.type === 'expense') totals.expenses += amount;
  }
  return totals;
}

export function sumByCategory(transactions) {
  const grouped = new Map();
  for (const transaction of transactions) {
    if (transaction.type !== 'expense') continue;
    const amount = Number(transaction.amount) || 0;
    grouped.set(transaction.category, (grouped.get(transaction.category) || 0) + amount);
  }

  return [...grouped.entries()]
    .map(([category, amount]) => {
      const meta = CATEGORY_META[category] || { icon: '🏷️', color: '#64748B' };
      return { category, amount, icon: meta.icon, color: meta.color };
    })
    .sort((first, second) => second.amount - first.amount);
}

export function budgetStatus(expenses, budget) {
  if (!(Number(budget) > 0)) {
    return { label: 'No budget set', detail: 'Set a monthly limit to track your spending.', tone: 'neutral', percent: 0 };
  }

  const rawPercent = (Number(expenses) / Number(budget)) * 100;
  const percent = Math.round(rawPercent);
  if (rawPercent > 100) {
    return { label: 'Budget exceeded', detail: 'Your recorded spending is above the monthly limit.', tone: 'danger', percent };
  }
  if (rawPercent >= 100) {
    return { label: 'Budget fully used', detail: 'Your monthly limit has been reached. Increase it before recording another expense.', tone: 'danger', percent };
  }
  if (rawPercent >= 75) {
    return { label: 'Approaching limit', detail: 'You have used most of your budget. Review the next expense before adding it.', tone: 'warning', percent };
  }
  return { label: 'On track', detail: 'You are currently within your monthly budget.', tone: 'success', percent };
}

export function currentData(state) {
  const month = currentMonthKey();
  const monthTransactions = getMonthTransactions(state.transactions, month);
  const totals = calculateTotals(monthTransactions);
  const categoryTotals = sumByCategory(monthTransactions);
  const budgetPercent = state.budget > 0 ? (totals.expenses / state.budget) * 100 : 0;
  return {
    month,
    monthTransactions,
    totals,
    categoryTotals,
    balance: totals.income - totals.expenses,
    budgetPercent,
    budgetStatus: budgetStatus(totals.expenses, state.budget),
  };
}

export function sortedTransactions(state) {
  return [...state.transactions].sort((first, second) =>
    String(second.date).localeCompare(String(first.date))
      || String(second.id).localeCompare(String(first.id)));
}

export function filteredTransactions(state) {
  const query = state.search.trim().toLowerCase();
  return sortedTransactions(state).filter((transaction) => {
    const searchable = `${transaction.description} ${transaction.category} ${transaction.paymentMethod || ''}`.toLowerCase();
    return searchable.includes(query)
      && (state.typeFilter === 'all' || transaction.type === state.typeFilter)
      && (state.categoryFilter === 'all' || transaction.category === state.categoryFilter)
      && (state.monthFilter === 'all' || transaction.date.slice(0, 7) === state.monthFilter);
  });
}

export function categoryMeta(category) {
  return CATEGORY_META[category] || { icon: '🏷️', color: '#64748B' };
}

export function createDemoTransactions() {
  const today = new Date();
  const dayOffset = (offset) => localDateISO(new Date(
    today.getFullYear(),
    today.getMonth(),
    Math.max(1, today.getDate() - offset),
  ));
  const seed = [
    { type: 'income', amount: 12000, category: 'Allowance', description: 'Monthly allowance', paymentMethod: 'Bank Transfer', offset: 8 },
    { type: 'expense', amount: 180, category: 'Food & Dining', description: 'Lunch at campus', paymentMethod: 'UPI', offset: 0 },
    { type: 'expense', amount: 60, category: 'Transportation', description: 'Auto to university', paymentMethod: 'UPI', offset: 1 },
    { type: 'expense', amount: 420, category: 'Education', description: 'Lab notebook and stationery', paymentMethod: 'Cash', offset: 2 },
    { type: 'expense', amount: 350, category: 'Food & Dining', description: 'Groceries and snacks', paymentMethod: 'UPI', offset: 3 },
    { type: 'expense', amount: 799, category: 'Shopping', description: 'Everyday essentials', paymentMethod: 'Debit Card', offset: 4 },
    { type: 'expense', amount: 150, category: 'Entertainment', description: 'Movie subscription', paymentMethod: 'UPI', offset: 5 },
    { type: 'income', amount: 1500, category: 'Part-time Work', description: 'Freelance project', paymentMethod: 'Bank Transfer', offset: 6 },
  ];
  return seed.map((item, index) => ({
    id: `demo-${Date.now()}-${index}`,
    type: item.type,
    amount: item.amount,
    category: item.category,
    date: dayOffset(item.offset),
    description: item.description,
    paymentMethod: item.paymentMethod,
  }));
}
