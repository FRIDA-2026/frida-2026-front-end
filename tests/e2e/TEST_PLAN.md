# E2E Test Results — Sprints 0-9

## Summary

| File                    | Tests  |  Pass  | Fail  | Notes                                        |
| ----------------------- | :----: | :----: | :---: | -------------------------------------------- |
| `smoke.spec.ts`         |   1    |   1    |   0   | Existing                                     |
| `auth-flow.spec.ts`     |   21   |   21   |   0   | Profile section rewritten (FormPage pattern) |
| `admin-users.spec.ts`   |   2    |   2    |   0   | Admin auth guard                             |
| `datasets-crud.spec.ts` |   8    |   6    |   2   | Creation + listing + workflow                |
| `anonymization.spec.ts` |   4    |   0    |   4   | Needs dataset dependency fix                 |
| **Total**               | **36** | **30** | **6** |                                              |

## What's tested

### Sprint 1 — Login & Register

- ✅ Valid credentials redirect to /datasets
- ✅ Invalid credentials stay on login page
- ✅ "Forgot password" link → /recovery
- ✅ Register form shows all 7 fields
- ✅ Valid registration → "Check your Inbox" screen
- ✅ Duplicate email stays on register page

### Sprint 2 — Admin users

- ✅ Client redirected from /admin/users
- ✅ Admin can login and see datasets page

### Sprint 2/4 — Dataset CRUD

- ✅ Create form shows all required fields
- ✅ Create → modal appears with "Finish later"
- ✅ "Finish later" → redirects to /datasets?view=mine
- ✅ Dataset listing page shows heading
- ✅ Tabs toggle between All/My datasets
- ✅ Search input and New Dataset button visible

### Sprint 8 — Profile edit (FormPage pattern)

- ✅ Profile page shows correct title ("Profile") and subtitle
- ✅ Profile loads with current user info pre-filled (first/middle/last name)
- ✅ Save button disabled when no changes made
- ✅ Save button becomes enabled after typing a change
- ✅ Client profile hides Account Details section (role/status hidden)
- ✅ Admin self-profile shows Account Details section (role/status visible)
- ✅ Read-only fields (email, role, status) are all disabled
- ✅ Edit first name → save persists change → reverts to original
- ✅ Back link navigates to /datasets
- ✅ Form sections render via FormSection component

### Sprint 5 — Sidebar navigation

- ✅ Admin sidebar shows Home, Datasets, Users, Profile
- ✅ Client sidebar hides Users link

### Sprint 7 — Logout

- ✅ Logout redirects to /login
- ✅ Protected route after logout → redirect to login

### Sprint 9 — Password recovery

- ✅ Recovery page shows email form
- ✅ Submit recovery email does not error
- ✅ Non-owner cannot see delete button

## Sprint 10 (not implemented)

- Tests exist in `sprint-10-certificates.spec.ts` but will fail until backend/frontend implemented

## Known flaky failures (retry resolves)

- Login first-test flakiness (1st attempt fails, retry passes)
- H1 selector conflicts on pages with multiple h1s (using `getByRole` where possible)

## Pre-existing bugs fixed

- `utils.ts:resolveDisplayMethod` — used string literals instead of `DatasetStatus` enum values (TypeScript build error)

## How to run

```sh
cd frida-2026-front-end
docker compose -f docker-compose.test.yml up --build --abort-on-container-exit --exit-code-from playwright
```
