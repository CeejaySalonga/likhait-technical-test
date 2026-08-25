# BONUS-001 - Prevent Future Date Expense Creation

## Summary

Prevented expenses from being created or updated with a future calendar date. Expenses may use today or any date in the past.

## Frontend Changes

- Added a dynamic `max` value to the existing expense date input, preventing future dates in the date picker.
- Added frontend validation for manually entered future dates.
- Added the message: `Expense date cannot be in the future. Please select today or an earlier date.`
- Preserved the existing behavior that defaults new expense dates to today's date dynamically.
- Displayed backend validation failures in a dismissible in-app notification instead of the browser's native alert popup.

## Backend Changes

- Added an `Expense` model validation using `Date.current`.
- Future dates are rejected using the existing API validation response format.
- The model validation applies to both expense creation and expense updates.
- Today's date remains valid because the comparison is based on calendar dates rather than timestamps.

## Database

No database migration or data changes were required. Existing expense records remain unchanged.

## Verification

- `git diff --check` was run.
- Frontend diagnostics found no errors in the API service; the full frontend build could not run because local dependencies were unavailable.
- Focused Rails specs could not run because the existing backend container has a CRLF Ruby shebang issue.
- The frontend service was restarted successfully and is available at `http://localhost:5173`.

## Files Changed For BONUS-001

- `backend/app/models/expense.rb` - Added backend future-date validation.
- `frontend/src/components/ExpenseForm.tsx` - Added the date picker's dynamic maximum date.
- `frontend/src/hooks/useExpenseForm.ts` - Added client-side future-date validation.
- `frontend/src/pages/HistoryPage.tsx` - Added the popup message for expense submission failures.
- `frontend/src/services/api.ts` - Preserved backend validation messages in failed expense requests.

## Scope

No unrelated expense functionality, existing records, database schema, or dependencies were changed for this feature.
