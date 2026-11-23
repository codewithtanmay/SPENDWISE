# SpendWise code organisation

## Five real HTML pages

SpendWise is now organised as a small static multi-page website. Each page is a complete HTML document at the project root:

- `index.html` — dashboard
- `transactions.html` — transaction entry and history
- `budget.html` — monthly budget planner
- `analytics.html` — spending analytics
- `settings.html` — settings and category manager

Every HTML document includes the shared site header, navigation, page title area, footer, confirmation dialog and toast region. This small amount of repeated shell markup is intentional: the pages can be opened and understood independently, and navigation uses ordinary anchor links rather than a JavaScript page loader.

Each page contains its own semantic content and any HTML `<template>` elements needed for repeated rows or chips. JavaScript does not fetch page fragments or inject HTML strings.

## File responsibilities

| Location | Responsibility |
|---|---|
| `index.html` | Dashboard structure and dashboard templates |
| `transactions.html` | Transaction form, filters, results and transaction template |
| `budget.html` | Budget overview, budget form and advice panel |
| `analytics.html` | Monthly statistics, category breakdown and analytics template |
| `settings.html` | Theme control, category manager and settings actions |
| `css/style.css` | Imports the stylesheet modules in the correct order |
| `css/base.css` | Theme variables, reset and document defaults |
| `css/layout.css` | Navigation, header, page layout and footer |
| `css/components.css` | Reusable buttons, panels, cards, fields and dialogs |
| `css/pages/*.css` | Page-specific appearance |
| `css/responsive.css` | Tablet, mobile and reduced-motion rules |
| `js/app.js` | Reads the current page, initialises it and updates the shared header |
| `js/events.js` | Delegated event listeners for clicks, forms, filters and dialogs |
| `js/core/` | Configuration, state, browser storage, calculations and utilities |
| `js/components/` | Shared DOM update functions for transactions and budget visuals |
| `js/pages/` | Page-specific data population and refresh logic |
| `js/actions/` | Business actions, validation and persistence |

## Separation of concerns

- **HTML:** elements, labels, forms, content, navigation and reusable `<template>` elements.
- **CSS:** selectors, layout, colours, spacing, states and responsive rules.
- **JavaScript:** state, calculations, validation, event handling and DOM updates through properties and methods such as `textContent`, `classList`, `style` and `replaceChildren`.

There are no `innerHTML` page renderers or template strings containing HTML tags in the JavaScript source. Repeated UI elements are cloned from native HTML templates declared in the relevant page document.

## Navigation and shared data

The app uses ordinary links between the five HTML documents. All pages load the same JavaScript modules and use the same `localStorage` keys as the original SpendWise project. Data is therefore shared across pages without a backend or build system.

No framework or compilation step is used. Browser-native JavaScript modules are loaded directly by the browser through a local web server or GitHub Pages.
