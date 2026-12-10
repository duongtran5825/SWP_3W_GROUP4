# Sprint 1 FE Khoi Implementation Plan

> **For agentic workers:** Use the task checkboxes to track implementation and review each workstream against the linked design.

**Goal:** Complete S1-56 through S1-68 on the current frontend.

**Architecture:** Keep services, query keys and page components local to their domains. Register the role-aware navigation centrally. Use the documented contracts and confirm request and response shapes against the historical application.

**Tech Stack:** React, Ant Design, React Router, TanStack Query, Axios, Vitest, Playwright.

**Spec:** [Sprint 1 frontend](../specs/2026-12-01-sprint-1-fe-khoi-design.md).

## Shared constraints

- Follow `CLAUDE.md` and `docs/huong-dan/quy-tac-code.md`. Max 200 significant lines per file, 60 per JS function and 80 per JSX function. Use dynamic permissions from `@scms/shared`.
- Keep fees, enrollment type, deadlines, and mutation results server-driven. Use Vietnamese labels and the existing Ant Design theme.
- The worktree has an existing `package-lock.json` modification. Stage only the sprint files.

## Workstreams

- [ ] **Invoices S1-56–57.** Implement `pages/payments/InvoiceListPage.jsx`, `InvoiceDetailPage.jsx` and their service. Test own/all scope, pending vs paid, linked registration matching `invoiceId`, and PDF access.
- [ ] **Catalog S1-58–60.** Implement `pages/courses/ResourceCatalogPage.jsx` and its service. Test permission-scoped lists, create/edit, room type selection, and confirmed deactivation using the existing endpoint.
- [ ] **Classes S1-61–68.** Implement `OpenClassesPage.jsx`, `OpenClassDetailPage.jsx`, `ManageClassesPage.jsx`, `ManageClassDetailPage.jsx`, and `ClassEditorPage.jsx` in `pages/courses` with scoped services and query keys. Test price display, order and queue responses, server-generated session schedule, preview before update, confirmed cancel, and roster access.
- [ ] **Integration.** Register routes and permission-aware menus centrally. Verify loading, empty and failure states; validate route guards, API payloads and actions in browser tests. Run `npm run lint`, `npm test`, `npm run build`, and `git diff --check`. Exercise live API with isolated historical data when available. Commit only sprint changes with a task reference in the message.
