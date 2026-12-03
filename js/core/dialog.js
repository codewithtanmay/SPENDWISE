import { money, formatDate, currentMonthKey } from './utils.js';

const dialog = document.getElementById('confirmation-dialog');
const detailList = document.getElementById('confirm-details');
const detailTemplate = document.getElementById('confirm-detail-template');

export function openConfirmation({ kind = 'default', icon = '✓', tone = 'purple-soft', kicker, title, description, details = [], warning = '', confirmLabel = 'Confirm', confirmTone = 'button-primary' }) {
  if (!dialog || !detailList || !detailTemplate) return;

  dialog.dataset.kind = kind;
  document.getElementById('confirm-icon').textContent = icon;
  document.getElementById('confirm-icon').className = `confirm-icon ${tone}`;
  document.getElementById('confirm-kicker').textContent = kicker;
  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-description').textContent = description;
  document.getElementById('confirm-warning').textContent = warning;
  document.getElementById('confirm-warning').hidden = !warning;
  document.getElementById('confirm-accept').textContent = confirmLabel;
  document.getElementById('confirm-accept').className = `button ${confirmTone}`;

  const fragment = document.createDocumentFragment();
  for (const detail of details) {
    const row = detailTemplate.content.cloneNode(true);
    row.querySelector('[data-field="label"]').textContent = detail.label;
    row.querySelector('[data-field="value"]').textContent = detail.value;
    fragment.append(row);
  }
  detailList.replaceChildren(fragment);

  if (!dialog.open) dialog.showModal();
}

export function showPendingConfirmation(state) {
  if (state.pendingTransaction) {
    const item = state.pendingTransaction;
    const details = [
      { label: 'Type', value: item.type === 'income' ? 'Income' : 'Expense' },
      { label: 'Amount', value: money(item.amount) },
      { label: 'Category', value: item.category },
      { label: 'Description', value: item.description },
      { label: 'Date', value: formatDate(item.date) },
      { label: 'Payment method', value: item.paymentMethod },
    ];
    openConfirmation({
      kind: 'transaction',
      icon: item.type === 'income' ? '↗' : '↘',
      tone: item.type === 'income' ? 'green-soft' : 'purple-soft',
      kicker: 'PLEASE CHECK THE DETAILS',
      title: item.isEdit ? 'Confirm your changes' : 'Confirm this transaction',
      description: 'Make sure the details are correct before saving.',
      details,
      warning: item.warning || '',
      confirmLabel: 'Confirm and save',
    });
    return;
  }

  if (state.pendingBudget !== null) {
    const value = state.pendingBudget;
    const currentExpenses = state.transactions
      .filter((item) => item.type === 'expense' && item.date.slice(0, 7) === currentMonthKey())
      .reduce((sum, item) => sum + item.amount, 0);
    const warning = value > 0 && value < currentExpenses
      ? 'This new limit is lower than the expenses already recorded this month. New expense entries will be paused until the limit is increased.'
      : value === 0
        ? 'Your monthly budget will be removed. You can set another one at any time.'
        : 'Your monthly spending indicator will use this amount as its limit.';
    openConfirmation({
      kind: 'budget',
      icon: '▦',
      tone: 'purple-soft',
      kicker: 'BUDGET REVIEW',
      title: 'Confirm budget change',
      description: 'You are setting your monthly spending limit to:',
      details: [{ label: 'Monthly budget', value: value > 0 ? money(value) : 'No budget' }],
      warning,
      confirmLabel: 'Confirm budget',
    });
    return;
  }

  if (state.pendingCategory) {
    const item = state.pendingCategory;
    const isAdding = item.action === 'add';
    openConfirmation({
      kind: 'category',
      icon: isAdding ? '🏷' : '×',
      tone: isAdding ? 'purple-soft' : 'red-soft',
      kicker: 'CATEGORY REVIEW',
      title: isAdding ? 'Add this category?' : 'Remove this category?',
      description: isAdding
        ? 'Check the category details before adding it to your list.'
        : 'This category will no longer be available when recording new transactions.',
      details: [
        { label: 'Category', value: item.name },
        { label: 'Applies to', value: item.type === 'expense' ? 'Expenses' : 'Income' },
      ],
      warning: isAdding
        ? 'You can remove it later from Settings if you no longer need it.'
        : 'Existing transactions are not changed. You can only remove a category when no saved transaction is using it.',
      confirmLabel: isAdding ? 'Add category' : 'Remove category',
      confirmTone: isAdding ? 'button-primary' : 'button-danger-outline',
    });
  }
}

export function closeConfirmation() {
  if (dialog?.open) dialog.close();
}

export function clearPendingActions(state) {
  state.pendingTransaction = null;
  state.pendingBudget = null;
  state.pendingCategory = null;
}
