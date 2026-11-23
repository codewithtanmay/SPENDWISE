import { state } from '../core/state.js';
import { currentData } from '../core/calculations.js';
import { formatMonth, money } from '../core/utils.js';
import { cloneTemplate } from '../core/dom.js';

export function initialiseAnalytics(root) {
  const data = currentData(state);
  const expenses = data.monthTransactions.filter((item) => item.type === 'expense');
  const largest = expenses.reduce((best, item) => (!best || item.amount > best.amount ? item : best), null);
  const average = data.totals.expenses / Math.max(1, new Date().getDate());
  const highest = data.categoryTotals[0];

  root.querySelector('[data-bind="analytics-month"]').textContent = formatMonth(data.month);
  root.querySelector('[data-bind="transaction-count"]').textContent = data.monthTransactions.length;
  root.querySelector('[data-bind="daily-average"]').textContent = money(average);
  root.querySelector('[data-bind="top-category"]').textContent = highest?.category || '—';
  root.querySelector('[data-bind="top-category-amount"]').textContent = highest ? money(highest.amount) : 'Add an expense to begin';
  root.querySelector('[data-bind="largest-expense"]').textContent = money(largest?.amount || 0);
  root.querySelector('[data-bind="largest-expense-name"]').textContent = largest?.description || 'No expenses this month';
  root.querySelector('[data-bind="category-month"]').textContent = formatMonth(data.month);
  root.querySelector('[data-bind="total-spent"]').textContent = money(data.totals.expenses);

  renderCategoryBars(root, data.categoryTotals, data.totals.expenses);
}

function renderCategoryBars(root, categoryTotals, totalExpenses) {
  const list = root.querySelector('#category-analytics-list');
  const empty = root.querySelector('#analytics-empty');
  list.replaceChildren();

  if (!categoryTotals.length) {
    empty.hidden = false;
    return;
  }
  empty.hidden = true;
  const maxAmount = Math.max(...categoryTotals.map((item) => item.amount), 1);
  const fragment = document.createDocumentFragment();

  for (const item of categoryTotals) {
    const row = cloneTemplate(root, 'category-analytics-template');
    const icon = row.querySelector('[data-field="category-icon"]');
    icon.textContent = item.icon;
    icon.style.setProperty('--category-color', item.color);
    row.querySelector('[data-field="category"]').textContent = item.category;
    row.querySelector('[data-field="amount"]').textContent = money(item.amount);
    const bar = row.querySelector('[data-field="bar"]');
    bar.style.width = `${(item.amount / maxAmount) * 100}%`;
    bar.style.backgroundColor = item.color;
    row.querySelector('[data-field="share"]').textContent = `${totalExpenses > 0 ? Math.round((item.amount / totalExpenses) * 100) : 0}% of spending`;
    fragment.append(row);
  }
  list.append(fragment);
}
