import { state } from '../core/state.js';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../core/config.js';
import { cloneTemplate, setText } from '../core/dom.js';

export function initialiseSettings(root) {
  updateThemeControl(root);
  updateCategoryManager(root);
  const feedback = root.querySelector('#settings-feedback');
  feedback.textContent = state.settingsFeedback;
  feedback.hidden = !state.settingsFeedback;
}

export function updateThemeControl(root = document) {
  const button = root.querySelector('#settings-theme-toggle');
  if (!button) return;
  button.classList.toggle('theme-choice-dark', state.theme === 'dark');
  button.querySelector('span[aria-hidden="true"]').textContent = state.theme === 'light' ? '☾' : '☀';
  setText(root, '[data-bind="theme-label"]', state.theme === 'light' ? 'Switch to dark' : 'Switch to light');
}

export function updateCategoryManager(root = document) {
  const list = root.querySelector('#category-chip-list');
  if (!list) return;
  const type = state.categoryType;
  const defaults = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const feedback = root.querySelector('#category-feedback');
  feedback.textContent = state.categoryFeedback;
  feedback.className = `form-feedback ${state.categoryFeedback.startsWith('Added') || state.categoryFeedback.startsWith('Removed') ? 'success' : 'error'}`;
  feedback.hidden = !state.categoryFeedback;

  root.querySelectorAll('[data-category-type]').forEach((button) => {
    button.classList.toggle('selected', button.dataset.categoryType === type);
  });

  list.replaceChildren();
  const fragment = document.createDocumentFragment();
  for (const category of state.categories[type]) {
    const chip = cloneTemplate(root, 'category-chip-template');
    chip.querySelector('[data-field="category-name"]').textContent = category;
    chip.querySelector('[data-field="category-kind"]').textContent = defaults.includes(category) ? 'Default' : 'Custom';
    const removeButton = chip.querySelector('[data-action="remove-category"]');
    removeButton.dataset.category = category;
    removeButton.setAttribute('aria-label', `Remove ${category} category`);
    removeButton.title = `Remove ${category}`;
    fragment.append(chip);
  }
  list.append(fragment);
}
