# E3-S4 Accessibility Checklist (WCAG 2.2 AA)

Date: 2026-08-11
Scope: Shared UI components + key login/forms flows (Admin, POS, Ops)

## Shared UI Components

1. Modal (`packages/ui/src/components/Modal.tsx`)
- [x] `role="dialog"` and `aria-modal="true"` applied.
- [x] Dialog title is referenced via `aria-labelledby`.
- [x] Dialog body is referenced via `aria-describedby`.
- [x] Escape closes modal.
- [x] Keyboard focus is trapped while open.
- [x] Focus returns to previously focused element on close.

2. Table (`packages/ui/src/components/Table.tsx`)
- [x] Clickable rows are keyboard-focusable (`tabIndex=0`).
- [x] Row action can be triggered with `Enter` and `Space`.
- [x] Error state message is announced (`role="status"`, `aria-live="polite"`).

3. Input / Select / Textarea
- [x] `aria-invalid` is set when field has validation error.
- [x] Error message IDs are linked via `aria-describedby`.
- [x] Error text uses `role="alert"` for immediate announcement.

## Manual Validation Flows

1. Login flows (Admin/POS/Ops)
- [ ] Keyboard-only navigation reaches all controls in logical order.
- [ ] Focus remains visible on all interactive controls.
- [ ] Screen reader announces labels and validation errors.

2. Key forms
- [ ] Product create/edit form
- [ ] Customer create form in POS
- [ ] Production advance/quality-check forms in Ops

For each form verify:
- [ ] Label is announced for every input/select/textarea.
- [ ] Invalid fields expose `aria-invalid=true`.
- [ ] Error text is associated and announced.
- [ ] Modal dialogs return focus to trigger after close.

## Suggested QA Tools

- Browser DevTools Accessibility Tree
- Lighthouse Accessibility audit
- Keyboard-only walkthrough (Tab/Shift+Tab/Enter/Space/Escape)
- VoiceOver (macOS)

## Verification status in this change set

- [x] Frontend build: `pnpm -r build`
- [x] E2E smoke: `pnpm test:e2e`
- [x] E2E a11y assertions in `tests/e2e/pos-ops-smoke.spec.ts`:
	- Login field errors expose `aria-invalid` and `aria-describedby`.
	- Modal starts with focus inside, traps focus with Tab/Shift+Tab, closes on Escape and restores trigger focus.
	- Admin clickable table rows support keyboard focus/activation and open edit modal with Enter.

## Remaining manual checks for full E3-S4 closure

- [ ] VoiceOver pass for login + key forms across Admin/POS/Ops.
