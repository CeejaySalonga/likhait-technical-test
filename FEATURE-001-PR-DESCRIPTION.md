# FEATURE-001 - Category Management

## Summary

Implemented category management while preserving the existing expense workflow and database records.

Users can now create, edit, view, and safely delete expense categories. Category icons are selected from the existing emoji-based icon system and remain available throughout the application.

## Backend Changes

- Added category create, update, and delete endpoints under `/api/categories`.
- Added category name validation:
  - Names cannot be blank.
  - Names must be unique, ignoring case.
- Added validation for supported category icons.
- Added a default icon for existing code paths that do not provide one.
- Included the persisted category icon in expense API responses.
- Prevented deletion of categories referenced by expenses with a clear validation response.
- Changed the category association to restrict deletion instead of deleting historical expenses.

## Database and Persistence

- Added an additive migration for the category `icon` column.
- Existing categories were retained and backfilled with their established icons.
- No database reset, drop, recreation, or destructive seed operation was performed.
- Updated seed behavior so existing expenses and categories are preserved across restarts.
- Existing category IDs remain unchanged, so expense relationships remain intact.

## Frontend Changes

- Added a Manage Categories page accessible from the sidebar.
- Added a category table displaying each category's icon, name, and actions.
- Added Add Category and Edit Category modals with name and icon selection.
- Added validation and error handling for invalid or duplicate category names.
- Added confirmation before category deletion.
- Added an Add Category button to the Expense History page.
- Connected the expense form to the dynamic category list.
- Preserved the existing icon display in expense entry and expense tables.
- Added vertical scrolling to the category table when many categories are present.
- Updated month navigation so January and December correctly roll across year boundaries.

## Expense Update Fix

Expense creation already converted a category name into its database ID, but expense editing sent the category name directly. The update request now performs the same category lookup and sends `category_id`, allowing category changes to persist correctly.

## Verification

Executed checks include:

```text
Frontend production build: passed
RuboCop on changed backend files: passed
Category API create/update/delete: verified against the running application
Referenced category deletion: rejected with HTTP 422
Frontend endpoint: HTTP 200
Backend categories endpoint: HTTP 200
```

The application was also restarted during verification to confirm the updated frontend and backend processes loaded the changes.

## Files Added

- `backend/db/migrate/20260825000001_add_icons_to_categories.rb`
- `frontend/src/components/CategoryManagement.tsx`
- `FEATURE-001-PR-DESCRIPTION.md`

## Scope

Changes were limited to the category API, category persistence, category UI, expense category integration, and the related navigation and month-navigation fixes. Unrelated existing worktree changes were left untouched.
