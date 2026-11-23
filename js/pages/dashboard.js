import { state } from '../core/state.js';
import { currentData, sortedTransactions } from '../core/calculations.js';
import { money, todayLabel } from '../core/utils.js';
import { renderTransactionRows } from '../components/transactions.js';
import { renderBudgetOverview } from '../components/budget.js';
import { cloneTemplate } from '../core/dom.js';

export function initialiseDashboard(root) {
  const data = currentData(state);
  const budgetHelper = state.budget > 0
    ? `${money(Math.max(state.budget - data.totals.expenses, 0))} left in your plan`
    : 'Choose a monthly spending limit';
  const topCategory = data.categoryTotals[0]?.category || 'Add an expense to begin';

  root.querySelector('[data-bind="today-label"]').textContent = todayLabel();
  root.querySelectorAll('[data-bind="income"]').forEach((node) => { node.textContent = money(data.totals.income); });
  root.querySelectorAll('[data-bind="expenses"]').forEach((node) => { node.textContent = money(data.totals.expenses); });
  root.querySelectorAll('[data-bind="balance"]').forEach((node) => { node.textContent = money(data.balance); });
  root.querySelector('[data-bind="top-category"]').textContent = topCategory;
  root.querySelector('[data-bind="budget-percent"]').textContent = state.budget > 0 ? `${Math.round(data.budgetPercent)}%` : '—';
  root.querySelector('[data-bind="budget-helper"]').textContent = budgetHelper;
  root.querySelector('[data-bind="budget-badge"]').hidden = !(state.budget > 0 && data.budgetPercent >= 100);

  const recent = sortedTransactions(state).slice(0, 5);
  renderTransactionRows(root, recent, true);
  const recentCount = root.querySelector('[data-bind="recent-count"]');
  recentCount.textContent = recent.length
    ? `Showing the latest ${recent.length} ${recent.length === 1 ? 'transaction' : 'transactions'}`
    : 'Your latest activity will appear here';

  renderBudgetOverview(root, data.totals.expenses, state.budget);
  renderCategoryPreview(root, data.categoryTotals, data.totals.expenses);
}

function renderCategoryPreview(root, categoryTotals, totalExpenses) {
  const list = root.querySelector('#category-preview-list');
  const empty = root.querySelector('#category-preview-empty');
  list.replaceChildren();

  if (!categoryTotals.length) {
    empty.hidden = false;
    return;
  }
  empty.hidden = true;
  const fragment = document.createDocumentFragment();

  for (const item of categoryTotals.slice(0, 4)) {
    const row = cloneTemplate(root, 'category-preview-template');
    const icon = row.querySelector('[data-field="category-icon"]');
    icon.textContent = item.icon;
    icon.style.setProperty('--category-color', item.color);
    row.querySelector('[data-field="category"]').textContent = item.category;
    row.querySelector('[data-field="amount"]').textContent = money(item.amount);
    const bar = row.querySelector('[data-field="bar"]');
    bar.style.width = `${totalExpenses ? (item.amount / totalExpenses) * 100 : 0}%`;
    bar.style.backgroundColor = item.color;
    fragment.append(row);
  }
  list.append(fragment);
}
