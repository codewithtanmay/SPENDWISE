import { VIEW_META } from './core/config.js';
import { state, persistInitialValues } from './core/state.js';
import { todayTopbarLabel } from './core/utils.js';
import { initialiseDashboard } from './pages/dashboard.js';
import { initialiseTransactions } from './pages/transactions.js';
import { initialiseBudget } from './pages/budget.js';
import { initialiseAnalytics } from './pages/analytics.js';
import { initialiseSettings } from './pages/settings.js';
import { bindEvents } from './events.js';

const pageRoot = document.getElementById('app-view');
const topbar = document.querySelector('.topbar');
const siteNav = document.getElementById('site-nav');
const mobileNavBackdrop = document.getElementById('mobile-nav-backdrop');

const pageInitialisers = {
  dashboard: initialiseDashboard,
  transactions: initialiseTransactions,
  budget: initialiseBudget,
  analytics: initialiseAnalytics,
  settings: initialiseSettings,
};

function updateThemeControl() {
  const themeButton = document.getElementById('theme-toggle');
  const nextTheme = state.theme === 'light' ? 'dark' : 'light';

  themeButton.querySelector('span').textContent = state.theme === 'light' ? '☾' : '☀';
  themeButton.setAttribute('aria-label', `Switch to ${nextTheme} mode`);
  themeButton.title = `Switch to ${nextTheme} mode`;
}

export function updateChrome() {
  const page = state.activeView;
  const meta = VIEW_META[page] || VIEW_META.dashboard;

  document.getElementById('page-title').textContent = meta.title;
  document.getElementById('page-eyebrow').textContent = meta.eyebrow;
  document.getElementById('topbar-date').textContent = todayTopbarLabel();
  document.documentElement.dataset.theme = state.theme;
  updateThemeControl();

  siteNav.querySelectorAll('[data-page]').forEach((link) => {
    const active = link.dataset.page === page;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  siteNav.classList.toggle('nav-open', state.mobileOpen);
  topbar.classList.toggle('topbar-menu-open', state.mobileOpen);
  mobileNavBackdrop.classList.toggle('is-visible', state.mobileOpen);
  mobileNavBackdrop.setAttribute('aria-hidden', String(!state.mobileOpen));
  document.body.classList.toggle('nav-drawer-open', state.mobileOpen);

  const menuButton = document.getElementById('mobile-menu-button');
  menuButton.setAttribute('aria-expanded', String(state.mobileOpen));
  menuButton.setAttribute('aria-label', state.mobileOpen ? 'Close navigation' : 'Open navigation');
}

export function render() {
  const initialisePage = pageInitialisers[state.activeView];
  if (!initialisePage) {
    console.error(`Unknown SpendWise page: ${state.activeView}`);
    return;
  }

  updateChrome();
  initialisePage(pageRoot);
  updateChrome();

  if (window.location.hash === '#editor' || window.location.hash === '#transaction-editor') {
    document.getElementById('transaction-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export function closeMobileNavigation() {
  state.mobileOpen = false;
  updateChrome();
}

persistInitialValues();
state.activeView = document.body.dataset.page || 'dashboard';
document.documentElement.dataset.theme = state.theme;
bindEvents({ render, updateChrome, closeMobileNavigation, topbar });
render();
