import { state } from '../core/state.js';
import { blankForm } from '../core/utils.js';
import { persist } from '../core/storage.js';

export function prepareCategory(form) {
  const name = String(new FormData(form).get('categoryName') || '').trim();
  if (name.length < 2) {
    state.categoryFeedback = 'Enter a category name with at least two characters.';
    return { ok: false, message: state.categoryFeedback };
  }

  const list = state.categories[state.categoryType];
  if (list.some((item) => item.toLowerCase() === name.toLowerCase())) {
    state.categoryFeedback = 'That category already exists.';
    return { ok: false, message: state.categoryFeedback };
  }

  state.categoryFeedback = '';
  state.pendingCategory = { action: 'add', name, type: state.categoryType };
  return { ok: true };
}

export function prepareRemoveCategory(name) {
  const list = state.categories[state.categoryType];
  const inUse = state.transactions.some((item) => item.type === state.categoryType && item.category === name);
  if (inUse) {
    state.categoryFeedback = `“${name}” is used by a saved transaction. Edit or remove that transaction before deleting this category.`;
    return { ok: false, message: state.categoryFeedback };
  }
  if (list.length <= 1) {
    state.categoryFeedback = 'Keep at least one category in this list.';
    return { ok: false, message: state.categoryFeedback };
  }
  state.categoryFeedback = '';
  state.pendingCategory = { action: 'remove', name, type: state.categoryType };
  return { ok: true };
}

export function confirmCategoryChange() {
  const item = state.pendingCategory;
  if (!item) return { ok: false };

  const list = state.categories[item.type];
  if (item.action === 'add') {
    if (list.some((category) => category.toLowerCase() === item.name.toLowerCase())) {
      state.categoryFeedback = 'That category already exists.';
      state.pendingCategory = null;
      return { ok: false, message: state.categoryFeedback };
    }
    list.push(item.name);
    persist('categories', state.categories);
    state.categoryFeedback = `Added “${item.name}” to your ${item.type} categories.`;
    state.pendingCategory = null;
    return { ok: true, action: 'add' };
  }

  const inUse = state.transactions.some((transaction) => transaction.type === item.type && transaction.category === item.name);
  if (inUse || list.length <= 1) {
    state.categoryFeedback = inUse
      ? `“${item.name}” is used by a saved transaction. Edit or remove that transaction first.`
      : 'Keep at least one category in this list.';
    state.pendingCategory = null;
    return { ok: false, message: state.categoryFeedback };
  }

  state.categories[item.type] = list.filter((category) => category !== item.name);
  persist('categories', state.categories);
  if (state.formDraft.type === item.type && state.formDraft.category === item.name) {
    state.formDraft.category = state.categories[item.type][0];
  }
  if (state.categoryFilter === item.name) state.categoryFilter = 'all';
  state.categoryFeedback = `Removed “${item.name}”.`;
  state.pendingCategory = null;
  return { ok: true, action: 'remove' };
}
