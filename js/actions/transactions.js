import { state, persistTransactions } from '../core/state.js';
import { currentMonthKey, blankForm, formatMonth, money } from '../core/utils.js';
import { calculateTotals, getMonthTransactions } from '../core/calculations.js';

export function saveDraftFromForm(form) {
  if (!form) return;
  const formData = new FormData(form);
  state.formDraft = {
    ...state.formDraft,
    amount: String(formData.get('amount') ?? ''),
    category: String(formData.get('category') ?? state.formDraft.category),
    date: String(formData.get('date') ?? state.formDraft.date),
    description: String(formData.get('description') ?? ''),
    paymentMethod: String(formData.get('paymentMethod') ?? 'Other'),
  };
}

export function getEditingTransaction() {
  return state.transactions.find((item) => item.id === state.editingId) || null;
}

export function validateTransaction(formData) {
  const oldTransaction = getEditingTransaction();
  const targetMonth = formData.date.slice(0, 7);
  const newTransaction = {
    ...formData,
    id: oldTransaction ? oldTransaction.id : 'new-transaction',
  };
  const updatedTransactions = oldTransaction
    ? state.transactions.map((item) => item.id === oldTransaction.id ? newTransaction : item)
    : [...state.transactions, newTransaction];

  if (formData.type === 'expense') {
    const previousTransactions = state.transactions.filter((item) => {
      const isBeingEdited = oldTransaction && item.id === oldTransaction.id;
      const isSameMonth = String(item.date || '').slice(0, 7) === targetMonth;
      return !isBeingEdited && isSameMonth;
    });
    const previousTotals = calculateTotals(previousTransactions);
    const availableBalance = previousTotals.income - previousTotals.expenses;

    if (Number(formData.amount) > availableBalance) {
      return {
        ok: false,
        message: `Not enough balance. You have ${money(Math.max(availableBalance, 0))} available for ${formatMonth(targetMonth)}, but this expense is ${money(formData.amount)}. Add income or reduce the expense amount.`,
      };
    }
  }

  const monthsToCheck = [targetMonth];
  if (oldTransaction) {
    const oldMonth = oldTransaction.date.slice(0, 7);
    if (oldMonth !== targetMonth) monthsToCheck.push(oldMonth);
  }

  for (const month of monthsToCheck) {
    const monthTotals = calculateTotals(getMonthTransactions(updatedTransactions, month));
    if (monthTotals.expenses > monthTotals.income) {
      return {
        ok: false,
        message: `This change would leave ${formatMonth(month)} with more expenses than recorded income. Add income or reduce the expenses first.`,
      };
    }
  }

  let warning = '';
  if (formData.type === 'expense' && targetMonth === currentMonthKey() && state.budget > 0) {
    const monthTotals = calculateTotals(getMonthTransactions(updatedTransactions, currentMonthKey()));
    if (monthTotals.expenses > state.budget) {
      return {
        ok: false,
        message: `This expense would exceed your monthly budget by ${money(monthTotals.expenses - state.budget)}. Increase your budget first if the new limit is intentional.`,
      };
    }
    if (monthTotals.expenses >= state.budget * 0.75) {
      warning = monthTotals.expenses >= state.budget
        ? 'This entry will use the full monthly budget. Further expense entries will be paused until you increase the budget.'
        : `After this entry, you will have used ${Math.round((monthTotals.expenses / state.budget) * 100)}% of your monthly budget.`;
    }
  }

  return { ok: true, warning };
}

export function prepareTransaction(form) {
  saveDraftFromForm(form);
  const amount = Number(state.formDraft.amount);
  const description = state.formDraft.description.trim();

  if (!Number.isFinite(amount) || amount <= 0) {
    state.formMessage = { text: 'Enter an amount greater than ₹0.', kind: 'error' };
    return { ok: false, message: state.formMessage.text };
  }
  if (!description) {
    state.formMessage = { text: 'Add a short description for this transaction.', kind: 'error' };
    return { ok: false, message: state.formMessage.text };
  }
  if (!state.formDraft.date) {
    state.formMessage = { text: 'Choose a transaction date.', kind: 'error' };
    return { ok: false, message: state.formMessage.text };
  }

  const formData = { ...state.formDraft, amount, description };
  const validation = validateTransaction(formData);
  if (!validation.ok) {
    state.formMessage = { text: validation.message, kind: 'error' };
    return validation;
  }

  state.formMessage = { text: '', kind: '' };
  state.pendingTransaction = {
    ...formData,
    isEdit: Boolean(state.editingId),
    warning: validation.warning,
  };
  return { ok: true };
}

export function confirmTransaction() {
  if (!state.pendingTransaction) return { ok: false };
  const wasEditing = Boolean(state.pendingTransaction.isEdit);
  const formData = { ...state.pendingTransaction };
  delete formData.isEdit;
  delete formData.warning;

  const validation = validateTransaction(formData);
  if (!validation.ok) {
    state.pendingTransaction = null;
    state.formMessage = { text: validation.message, kind: 'error' };
    return validation;
  }

  if (state.editingId) {
    state.transactions = state.transactions.map((item) => item.id === state.editingId ? { ...item, ...formData } : item);
    state.editingId = null;
    state.settingsFeedback = '';
  } else {
    const id = `tx-${Date.now()}-${state.transactions.length + 1}`;
    state.transactions.unshift({ ...formData, id });
  }

  persistTransactions();
  state.pendingTransaction = null;
  state.formDraft = blankForm();
  state.formDraft.category = state.categories.expense[0];
  state.formMessage = { text: '', kind: '' };
  return { ok: true, edited: wasEditing };
}

export function openEdit(id) {
  const transaction = state.transactions.find((item) => item.id === id);
  if (!transaction) return false;

  const availableCategories = state.categories[transaction.type];
  state.editingId = id;
  state.formDraft = {
    type: transaction.type,
    amount: String(transaction.amount),
    category: availableCategories.includes(transaction.category) ? transaction.category : availableCategories[0],
    date: transaction.date,
    description: transaction.description,
    paymentMethod: transaction.paymentMethod || 'Other',
  };
  state.formMessage = { text: 'Editing existing transaction', kind: 'info' };
  state.activeView = 'transactions';
  state.mobileOpen = false;
  return true;
}

export function deleteTransaction(id) {
  const transaction = state.transactions.find((item) => item.id === id);
  if (!transaction) return { ok: false };

  const remainingTransactions = state.transactions.filter((item) => item.id !== id);
  const month = transaction.date.slice(0, 7);
  const monthTotals = calculateTotals(getMonthTransactions(remainingTransactions, month));
  if (monthTotals.expenses > monthTotals.income) {
    return {
      ok: false,
      message: 'This income is supporting recorded expenses. Edit or remove those expenses before deleting it.',
    };
  }
  if (!window.confirm(`Delete “${transaction.description}”? This action cannot be undone.`)) {
    return { ok: false, cancelled: true };
  }

  state.transactions = remainingTransactions;
  persistTransactions();
  if (state.editingId === id) {
    state.editingId = null;
    state.formDraft = blankForm();
    state.formDraft.category = state.categories.expense[0];
  }
  return { ok: true };
}
