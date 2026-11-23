import { budgetStatus } from '../core/calculations.js';
import { setTone } from '../core/dom.js';
import { money } from '../core/utils.js';

const TONES = ['neutral', 'danger', 'warning', 'success'];
const CIRCUMFERENCE = 2 * Math.PI * 55;

export function renderBudgetOverview(root, expenses, budget) {
  const panel = root.querySelector('[data-budget-overview]');
  if (!panel) return;

  const status = budgetStatus(expenses, budget);
  const hasBudget = Number(budget) > 0;
  const rawPercent = hasBudget ? (expenses / budget) * 100 : 0;
  const visualPercent = Math.min(Math.max(rawPercent, 0), 100);
  const remaining = hasBudget ? budget - expenses : 0;

  const ring = panel.querySelector('[data-field="ring-progress"]');
  const note = panel.querySelector('[data-field="status-note"]');
  const fill = panel.querySelector('[data-field="progress-fill"]');

  if (ring) {
    ring.setAttribute('stroke-dasharray', `${CIRCUMFERENCE} ${CIRCUMFERENCE}`);
    ring.setAttribute('stroke-dashoffset', String(CIRCUMFERENCE * (1 - visualPercent / 100)));
    ring.setAttribute('aria-label', `${status.percent}% budget used`);
    setTone(ring, TONES, status.tone);
  }
  if (fill) {
    fill.style.width = `${visualPercent}%`;
    setTone(fill, TONES, status.tone);
  }
  setTone(note, TONES, status.tone);

  panel.querySelector('[data-field="percent"]').textContent = hasBudget ? `${Math.round(rawPercent)}%` : '—';
  panel.querySelector('[data-field="spent"]').textContent = money(expenses);
  panel.querySelector('[data-field="budget-caption"]').textContent = hasBudget ? `of ${money(budget)}` : 'monthly limit not set';
  panel.querySelector('[data-field="remaining-label"]').textContent = !hasBudget
    ? 'Monthly budget'
    : remaining >= 0 ? 'Remaining this month' : 'Over budget by';
  const remainingValue = panel.querySelector('[data-field="remaining-value"]');
  remainingValue.textContent = hasBudget ? money(Math.abs(remaining)) : 'Not set';
  remainingValue.classList.toggle('negative-value', hasBudget && remaining < 0);
  panel.querySelector('[data-field="status-label"]').textContent = status.label;
  panel.querySelector('[data-field="status-detail"]').textContent = status.detail;
}
