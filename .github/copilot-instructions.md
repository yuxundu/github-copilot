# Task Manager App Guidelines

## Project Overview
- Single-page task manager (index.html, styles.css, script.js) running without a build step; open `index.html` directly or via a static server for testing.
- Features include task CRUD with filtering, localStorage persistence, live status messaging, and manual/system dark mode support.

## Markup Patterns
- Keep structure semantic: stick to `header`, `main`, `section`, and use wrappers (class `wrapper`) for layout constraints.
- Form interactions rely on `id`/`aria` pairs (`task-input`, `task-help`, `task-status`); preserve these IDs or update script references if you change them.
- Accessibility: maintain `aria-live` regions, toolbar roles, and visually hidden status messages when adding UI controls.

## Styling Conventions
- Theme variables are defined in `:root`; user-selected themes toggle `html[data-theme="light|dark"]` while system defaults use `prefers-color-scheme` guarded by `:root:not([data-theme="light"])`.
- Reuse existing utility classes (`wrapper`, `visually-hidden`, `theme-toggle`) and prefer custom properties plus `color-mix` for palette tweaks.
- Keep responsive tweaks in the existing `@media (max-width: 640px)` block; mirror desktop changes there when layout shifts.

## JavaScript Patterns
- State is managed through module-level arrays (`tasks`) and persisted with `localStorage`; read/write helpers already include error guards—extend them instead of bypassing.
- Use `generateId()` for task identifiers and keep task objects `{id,title,completed,createdAt}` to stay compatible with `renderTasks()`.
- Filter buttons are matched by `data-filter`; if you add new filters, update `setFilter()` and ensure copy tweaks the aria announcements.
- Theme handling lives in `applyTheme`, `initializeTheme`, and a `themeMediaQuery` listener; reuse these helpers to manage any new UI theme controls.

## Workflow Notes
- No automated tests; manually verify interactions (add/edit/delete, filters, theme toggle) in a browser after changes.
- If you introduce new assets, reference them with relative paths from `index.html`; there is no bundler to rewrite paths.
