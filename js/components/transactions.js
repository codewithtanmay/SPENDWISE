import { cloneTemplate } from '../core/dom.js';
import { categoryMeta } from '../core/calculations.js';
import { formatDate, money } from '../core/utils.js';

export function renderTransactionRows(root, transactions, compact = false) {
  const list = root.querySelector('#recent-transaction-list, #transaction-list-results');
  if (!list) return;

  const emptyState = root.querySelector(compact ? '#recent-transactions-empty' : '#transaction-list-empty');
  list.replaceChildren();

  if (!transactions.length) {
    if (emptyState) emptyState.hidden = false;
    return;
  }

  if (emptyState) emptyState.hidden = true;
  const fragment = document.createDocumentFragment();

  for (const transaction of transactions) {
    const row = cloneTemplate(root, 'transaction-row-template');
    const element = row.querySelector('.transaction-row');
    const icon = row.querySelector('[data-field="category-icon"]');
    const description = row.querySelector('[data-field="description"]');
    const category = row.querySelector('[data-field="category"]');
    const date = row.querySelector('[data-field="date"]');
    const amount = row.querySelector('[data-field="amount"]');
    const method = row.querySelector('[data-field="payment-method"]');
    const actions = row.querySelector('.row-actions');
    const meta = categoryMeta(transaction.category);

    element.dataset.transactionId = transaction.id;
    icon.textContent = meta.icon;
    icon.style.setProperty('--category-color', meta.color);
    description.textContent = transaction.description;
    description.title = transaction.description;
    category.textContent = transaction.category;
    date.textContent = formatDate(transaction.date);
    amount.textContent = `${transaction.type === 'income' ? '+' : '−'}${money(transaction.amount)}`;
    amount.classList.add(transaction.type);
    method.textContent = transaction.paymentMethod || 'Other';

    if (actions) {
      actions.hidden = compact;
      const editButton = actions.querySelector('[data-action="edit"]');
      const deleteButton = actions.querySelector('[data-action="delete"]');
      editButton.dataset.id = transaction.id;
      deleteButton.dataset.id = transaction.id;
      editButton.setAttribute('aria-label', `Edit ${transaction.description}`);
      deleteButton.setAttribute('aria-label', `Delete ${transaction.description}`);
      editButton.title = `Edit ${transaction.description}`;
      deleteButton.title = `Delete ${transaction.description}`;
    }
    fragment.append(row);
  }

  list.append(fragment);
}
