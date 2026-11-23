import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from './config.js';
import { blankForm } from './utils.js';
import { readTransactions, readBudget, readCategories, readTheme, persist } from './storage.js';

const startingBudget = readBudget();

export const state = {
  activeView: 'dashboard',
  mobileOpen: false,
  transactions: readTransactions(),
  budget: startingBudget,
  budgetDraft: startingBudget > 0 ? String(startingBudget) : '',
  theme: readTheme(),
  categories: readCategories(),
  categoryType: 'expense',
  categoryFeedback: '',
  pendingTransaction: null,
  pendingBudget: null,
  pendingCategory: null,
  editingId: null,
  search: '',
  typeFilter: 'all',
  categoryFilter: 'all',
  monthFilter: 'all',
  budgetFeedback: '',
  settingsFeedback: '',
  formMessage: { text: '', kind: '' },
  formDraft: blankForm(),
};

export function persistTransactions() {
  persist('transactions', state.transactions);
}

export function persistInitialValues() {
  try {
    if (localStorage.getItem('spendwise-transactions-v1') === null && state.transactions.length) {
      persistTransactions();
    }
    if (localStorage.getItem('spendwise-budget-v1') === null) {
      persist('budget', String(state.budget));
    }
    if (localStorage.getItem('spendwise-categories-v1') === null) {
      persist('categories', state.categories);
    }
    if (localStorage.getItem('spendwise-theme-v1') === null) {
      persist('theme', state.theme);
    }
  } catch (error) {
    console.warn('SpendWise could not initialise saved defaults.', error);
  }
}

export function resetAppData() {
  state.transactions = [];
  state.budget = 0;
  state.budgetDraft = '';
  state.categories = {
    expense: [...EXPENSE_CATEGORIES],
    income: [...INCOME_CATEGORIES],
  };
  state.pendingTransaction = null;
  state.pendingBudget = null;
  state.pendingCategory = null;
  state.categoryFeedback = '';
  state.budgetFeedback = '';
  state.categoryType = 'expense';
  state.theme = 'light';
  state.editingId = null;
  state.search = '';
  state.typeFilter = 'all';
  state.categoryFilter = 'all';
  state.monthFilter = 'all';
  state.formDraft = blankForm();
  state.formMessage = { text: '', kind: '' };
}
