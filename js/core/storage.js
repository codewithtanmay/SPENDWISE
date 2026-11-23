import { STORAGE_KEYS, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from './config.js';

export function safeTransactions(value) {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item) => item && typeof item === 'object'
      && (item.type === 'income' || item.type === 'expense')
      && Number.isFinite(Number(item.amount)) && Number(item.amount) > 0
      && typeof item.date === 'string' && typeof item.description === 'string')
    .map((item, index) => ({
      id: String(item.id || `restored-${index}-${Date.now()}`),
      type: item.type,
      amount: Number(item.amount),
      category: String(item.category || 'Other'),
      date: item.date,
      description: item.description.slice(0, 80),
      paymentMethod: String(item.paymentMethod || 'Other'),
    }));
}

export function readTransactions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.transactions);
    return saved ? safeTransactions(JSON.parse(saved)) : [];
  } catch (error) {
    console.warn('SpendWise could not read saved transactions.', error);
    return [];
  }
}

export function readBudget() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.budget);
    if (saved === null) return 0;

    const budget = Number(saved);
    if (!Number.isFinite(budget) || budget < 0) return 0;

    const noTransactionsSaved = localStorage.getItem(STORAGE_KEYS.transactions) === null;
    const wasSetByUser = localStorage.getItem(STORAGE_KEYS.budgetWasSet) === 'yes';
    if (budget === 10000 && noTransactionsSaved && !wasSetByUser) {
      localStorage.setItem(STORAGE_KEYS.budget, '0');
      return 0;
    }
    return budget;
  } catch (error) {
    console.warn('SpendWise could not read the saved budget.', error);
    return 0;
  }
}

function cleanCategoryList(savedList, defaults) {
  if (!Array.isArray(savedList)) return defaults.slice();

  const categories = [];
  for (const entry of savedList) {
    const name = String(entry || '').trim().slice(0, 24);
    const duplicate = categories.some((item) => item.toLowerCase() === name.toLowerCase());
    if (name && !duplicate) categories.push(name);
  }
  return categories.length ? categories : defaults.slice();
}

export function readCategories() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.categories) || '{}');
    return {
      expense: cleanCategoryList(saved.expense, EXPENSE_CATEGORIES),
      income: cleanCategoryList(saved.income, INCOME_CATEGORIES),
    };
  } catch (error) {
    console.warn('SpendWise could not read saved categories.', error);
    return {
      expense: EXPENSE_CATEGORIES.slice(),
      income: INCOME_CATEGORIES.slice(),
    };
  }
}

export function readTheme() {
  try {
    return localStorage.getItem(STORAGE_KEYS.theme) === 'dark' ? 'dark' : 'light';
  } catch (error) {
    console.warn('SpendWise could not read the saved theme.', error);
    return 'light';
  }
}

export function persist(key, value) {
  try {
    const savedValue = typeof value === 'string' ? value : JSON.stringify(value);
    localStorage.setItem(STORAGE_KEYS[key], savedValue);
    return true;
  } catch (error) {
    console.warn(`SpendWise could not save ${key}.`, error);
    return false;
  }
}

export function clearStoredData() {
  try {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
    return true;
  } catch (error) {
    console.warn('Unable to clear stored data.', error);
    return false;
  }
}
