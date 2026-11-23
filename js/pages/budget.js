import { state } from '../core/state.js';
import { currentData } from '../core/calculations.js';
import { formatMonth } from '../core/utils.js';
import { renderBudgetOverview } from '../components/budget.js';

export function initialiseBudget(root) {
  const data = currentData(state);
  root.querySelector('[data-bind="current-month"]').textContent = formatMonth(data.month);
  root.querySelector('#budget-input').value = state.budgetDraft;
  root.querySelectorAll('[data-budget-preset]').forEach((button) => {
    button.classList.toggle('preset-active', Number(state.budgetDraft) === Number(button.dataset.budgetPreset));
  });
  renderBudgetOverview(root, data.totals.expenses, state.budget);

  const advice = getBudgetAdvice(data);
  root.querySelector('[data-bind="advice-title"]').textContent = advice.title;
  root.querySelector('[data-bind="advice-description"]').textContent = advice.description;
  const feedback = root.querySelector('#budget-feedback');
  feedback.textContent = state.budgetFeedback;
  feedback.className = `form-feedback ${state.budgetFeedback.startsWith('Enter') ? 'error' : 'success'}`;
  feedback.hidden = !state.budgetFeedback;
}

function getBudgetAdvice(data) {
  if (state.budget <= 0) {
    return { title: data.budgetStatus.label, description: 'Set a budget to begin monitoring monthly expenses.' };
  }
  if (data.budgetPercent >= 100) {
    return { title: data.budgetStatus.label, description: 'Your recorded expenses are at or above your budget. Review your category breakdown to understand the biggest costs.' };
  }
  if (data.budgetPercent >= 75) {
    return { title: data.budgetStatus.label, description: 'You have used most of this month’s budget. Consider reviewing optional spending before your next purchase.' };
  }
  return { title: data.budgetStatus.label, description: 'Keep recording purchases as they happen so your dashboard stays useful.' };
}
