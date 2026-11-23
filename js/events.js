import { state } from './core/state.js';
import { blankForm } from './core/utils.js';
import { notify } from './core/notifications.js';
import { showPendingConfirmation, closeConfirmation, clearPendingActions } from './core/dialog.js';
import { setTheme, downloadTransactionsCSV, loadDemoData, clearAllData } from './actions/settings.js';
import { saveDraftFromForm, prepareTransaction, confirmTransaction, openEdit, deleteTransaction } from './actions/transactions.js';
import { prepareBudgetChange, confirmBudgetChange } from './actions/budget.js';
import { prepareCategory, prepareRemoveCategory, confirmCategoryChange } from './actions/categories.js';
import { updateTransactionList, updateTransactionFeedback } from './pages/transactions.js';

export function bindEvents({ render, updateChrome, closeMobileNavigation, topbar }) {
  document.addEventListener('click', async (event) => {
    if (event.target.closest('#mobile-menu-button')) {
      state.mobileOpen = !state.mobileOpen;
      updateChrome();
      return;
    }

    if (event.target.closest('#mobile-nav-backdrop')) {
      closeMobileNavigation();
      return;
    }

    if (event.target.closest('#theme-toggle, #settings-theme-toggle')) {
      setTheme(state.theme === 'light' ? 'dark' : 'light');
      render();
      return;
    }

    const formTypeButton = event.target.closest('[data-form-type]');
    if (formTypeButton) {
      saveDraftFromForm(document.getElementById('transaction-form'));
      state.formDraft.type = formTypeButton.dataset.formType;
      const categories = state.categories[state.formDraft.type];
      if (!categories.includes(state.formDraft.category)) state.formDraft.category = categories[0];
      state.formMessage = { text: '', kind: '' };
      render();
      return;
    }

    const categoryTypeButton = event.target.closest('[data-category-type]');
    if (categoryTypeButton) {
      state.categoryType = categoryTypeButton.dataset.categoryType;
      state.categoryFeedback = '';
      render();
      return;
    }

    const budgetPreset = event.target.closest('[data-budget-preset]');
    if (budgetPreset) {
      state.budgetDraft = String(Number(budgetPreset.dataset.budgetPreset));
      state.budgetFeedback = 'Budget preset selected. Save to apply it.';
      render();
      return;
    }

    const actionButton = event.target.closest('[data-action]');
    if (!actionButton) {
      if (state.mobileOpen && !event.target.closest('.topbar')) closeMobileNavigation();
      return;
    }

    const action = actionButton.dataset.action;

    if (action === 'edit') {
      if (openEdit(actionButton.dataset.id)) {
        render();
        document.getElementById('transaction-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else if (action === 'delete') {
      const result = deleteTransaction(actionButton.dataset.id);
      if (result.ok) {
        notify('Transaction deleted.');
        render();
      } else if (result.message) {
        notify(result.message, 'error');
      }
    } else if (action === 'cancel-edit') {
      state.editingId = null;
      state.formDraft = blankForm();
      state.formMessage = { text: '', kind: '' };
      render();
    } else if (action === 'load-demo') {
      const result = loadDemoData();
      if (result.ok) notify('Demo data loaded.');
      if (!result.cancelled) render();
    } else if (action === 'clear-data') {
      const result = clearAllData();
      if (result.ok) window.location.assign('index.html');
    } else if (action === 'export-csv') {
      const result = downloadTransactionsCSV();
      notify(result.ok ? 'Your transaction file is ready.' : result.message, result.ok ? 'success' : 'info');
    } else if (action === 'remove-category') {
      const result = prepareRemoveCategory(actionButton.dataset.category);
      if (result.ok) showPendingConfirmation(state);
      else render();
    }
  });

  document.addEventListener('submit', (event) => {
    const form = event.target;

    if (form.id === 'transaction-form') {
      event.preventDefault();
      const result = prepareTransaction(form);
      if (result.ok) {
        showPendingConfirmation(state);
      } else {
        render();
        notify(result.message, 'error');
      }
    } else if (form.id === 'budget-form') {
      event.preventDefault();
      const result = prepareBudgetChange(form);
      if (result.ok) showPendingConfirmation(state);
      else render();
    } else if (form.id === 'category-form') {
      event.preventDefault();
      const result = prepareCategory(form);
      if (result.ok) showPendingConfirmation(state);
      else render();
    }
  });

  document.addEventListener('input', (event) => {
    const target = event.target;

    if (target.id === 'transaction-search') {
      state.search = target.value;
      updateTransactionList(document.getElementById('app-view'));
      return;
    }

    if (target.id === 'budget-input') {
      state.budgetDraft = target.value;
      return;
    }

    if (target.closest('#transaction-form')) {
      saveDraftFromForm(document.getElementById('transaction-form'));
      if (state.formMessage.kind === 'error') {
        state.formMessage = { text: '', kind: '' };
        updateTransactionFeedback(document.getElementById('app-view'));
      }
    }
  });

  document.addEventListener('change', (event) => {
    const target = event.target;
    if (target.id === 'type-filter') state.typeFilter = target.value;
    else if (target.id === 'category-filter') state.categoryFilter = target.value;
    else if (target.id === 'month-filter') state.monthFilter = target.value;
    else return;
    updateTransactionList(document.getElementById('app-view'));
  });

  const dialog = document.getElementById('confirmation-dialog');
  document.getElementById('confirm-accept').addEventListener('click', () => {
    let result;
    let successMessage = '';

    if (state.pendingTransaction) {
      const wasEditing = Boolean(state.pendingTransaction.isEdit);
      result = confirmTransaction();
      successMessage = wasEditing ? 'Transaction updated successfully.' : 'Transaction added successfully.';
    } else if (state.pendingBudget !== null) {
      result = confirmBudgetChange();
      successMessage = result.budget > 0 ? 'Monthly budget saved.' : 'Monthly budget removed.';
    } else if (state.pendingCategory) {
      const action = state.pendingCategory.action;
      result = confirmCategoryChange();
      successMessage = action === 'add' ? 'Category added.' : 'Category removed.';
    }

    closeConfirmation();
    if (result?.ok) notify(successMessage);
    else if (result?.message) notify(result.message, 'error');
    render();
  });

  document.getElementById('confirm-cancel').addEventListener('click', () => {
    clearPendingActions(state);
    closeConfirmation();
  });

  dialog.addEventListener('cancel', () => clearPendingActions(state));
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      clearPendingActions(state);
      closeConfirmation();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.mobileOpen) closeMobileNavigation();
  });

  let lastScrollPosition = window.scrollY;
  window.addEventListener('scroll', () => {
    const currentPosition = window.scrollY;
    const movement = currentPosition - lastScrollPosition;

    if (Math.abs(movement) > 6) {
      if (state.mobileOpen || currentPosition < 90 || movement < 0) {
        topbar.classList.remove('topbar-hidden');
      } else if (currentPosition > 140) {
        topbar.classList.add('topbar-hidden');
      }
      lastScrollPosition = currentPosition;
    }
  }, { passive: true });
}
