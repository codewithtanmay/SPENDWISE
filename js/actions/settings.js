import { state, resetAppData, persistTransactions } from '../core/state.js';
import { STORAGE_KEYS } from '../core/config.js';
import { persist, clearStoredData } from '../core/storage.js';
import { createDemoTransactions } from '../core/calculations.js';
import { blankForm } from '../core/utils.js';

export function downloadTransactionsCSV() {
  if (!state.transactions.length) return { ok: false, message: 'There are no transactions to export.' };

  const columns = ['Date', 'Type', 'Description', 'Category', 'Payment method', 'Amount'];
  const rows = state.transactions.map((item) => [item.date, item.type, item.description, item.category, item.paymentMethod, item.amount]);
  const csvCell = (value) => {
    let text = String(value ?? '');
    if (/^[=+@-]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  const csv = [columns, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
  const file = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'spendwise-transactions.csv';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { ok: true };
}

export function loadDemoData() {
  const message = state.transactions.length
    ? 'Replace your current transactions with demonstration data?'
    : 'Load sample transactions to explore SpendWise?';
  if (!window.confirm(message)) return { ok: false, cancelled: true };

  state.transactions = createDemoTransactions();
  state.budget = 10000;
  state.budgetDraft = '10000';
  persistTransactions();
  persist('budget', '10000');
  persist('budgetWasSet', 'yes');
  state.settingsFeedback = 'Demo data loaded. Explore the dashboard, transactions and analytics.';
  return { ok: true };
}

export function clearAllData() {
  if (!window.confirm('Clear all transactions, budget and saved theme preference? This cannot be undone.')) {
    return { ok: false, cancelled: true };
  }

  clearStoredData();
  resetAppData();
  state.settingsFeedback = 'All saved data has been cleared.';
  state.activeView = 'dashboard';
  document.documentElement.dataset.theme = 'light';
  return { ok: true };
}

export function setTheme(theme) {
  state.theme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = state.theme;
  persist('theme', state.theme);
}
