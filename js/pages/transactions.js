import { state } from '../core/state.js';
import { filteredTransactions } from '../core/calculations.js';
import { PAYMENT_METHODS } from '../core/config.js';
import { formatMonth } from '../core/utils.js';
import { populateSelect, setText } from '../core/dom.js';
import { renderTransactionRows } from '../components/transactions.js';

export function initialiseTransactions(root) {
  const form = root.querySelector('#transaction-form');
  const editing = Boolean(state.editingId);
  const draft = state.formDraft;

  setText(root, '[data-bind="total-records"]', state.transactions.length);
  setText(root, '[data-bind="form-title"]', editing ? 'Edit transaction' : 'Add a transaction');
  setText(root, '[data-bind="submit-label"]', editing ? 'Save changes' : '＋ Add transaction');

  form.elements.amount.value = draft.amount;
  form.elements.date.value = draft.date;
  form.elements.description.value = draft.description;
  populateSelect(form.elements.category, state.categories[draft.type].map((name) => ({ value: name, label: name })), draft.category);
  form.elements.paymentMethod.value = draft.paymentMethod;

  root.querySelectorAll('[data-form-type]').forEach((button) => {
    const active = button.dataset.formType === draft.type;
    button.classList.toggle('selected', active);
    button.classList.toggle('expense-selected', active && draft.type === 'expense');
    button.classList.toggle('income-selected', active && draft.type === 'income');
  });

  const cancelButton = root.querySelector('[data-action="cancel-edit"]');
  cancelButton.hidden = !editing;
  updateTransactionFeedback(root);

  const allCategories = [...new Set([
    ...state.categories.expense,
    ...state.categories.income,
    ...state.transactions.map((item) => item.category),
  ])].sort((first, second) => first.localeCompare(second));
  populateSelect(
    root.querySelector('#category-filter'),
    allCategories.map((name) => ({ value: name, label: name })),
    state.categoryFilter,
    { value: 'all', label: 'All categories' },
  );

  const months = [...new Set(state.transactions.map((item) => item.date.slice(0, 7)).filter(Boolean))].sort().reverse();
  populateSelect(
    root.querySelector('#month-filter'),
    months.map((month) => ({ value: month, label: formatMonth(month) })),
    state.monthFilter,
    { value: 'all', label: 'All months' },
  );

  root.querySelector('#transaction-search').value = state.search;
  root.querySelector('#type-filter').value = state.typeFilter;
  updateTransactionList(root);
}

export function updateTransactionList(root = document) {
  const results = filteredTransactions(state);
  renderTransactionRows(root, results, false);
  const heading = root.querySelector('[data-bind="filter-count"]');
  if (heading) {
    heading.textContent = `${results.length} ${results.length === 1 ? 'record' : 'records'} matching your filters.`;
  }
}

export function updateTransactionFeedback(root = document) {
  const feedback = root.querySelector('#transaction-feedback');
  if (!feedback) return;
  feedback.textContent = state.formMessage.text;
  feedback.className = `form-feedback ${state.formMessage.kind}`;
  feedback.hidden = !state.formMessage.text;
}
