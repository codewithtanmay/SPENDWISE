import { state } from '../core/state.js';
import { persist } from '../core/storage.js';

export function prepareBudgetChange(form) {
  const rawValue = new FormData(form).get('budget');
  const value = Number(rawValue);
  if (!String(rawValue).trim() || !Number.isFinite(value) || value < 0) {
    state.budgetFeedback = 'Enter a valid monthly budget of ₹0 or more.';
    return { ok: false, message: state.budgetFeedback };
  }
  state.budgetFeedback = '';
  state.pendingBudget = value;
  return { ok: true };
}

export function confirmBudgetChange() {
  if (state.pendingBudget === null) return { ok: false };
  state.budget = state.pendingBudget;
  state.budgetDraft = state.budget > 0 ? String(state.budget) : '';
  persist('budget', String(state.budget));
  persist('budgetWasSet', 'yes');
  state.pendingBudget = null;
  state.budgetFeedback = state.budget > 0
    ? 'Your monthly spending limit has been updated.'
    : 'Your monthly budget has been removed.';
  return { ok: true, budget: state.budget };
}
