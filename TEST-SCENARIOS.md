# MergeTorch PR Test Scenarios

Eight pre-designed pull request scenarios for testing MergeTorch end-to-end.
Each entry includes: what to change, the expected risk score, expected policy hits, and the reviewer takeaway.

Score breakdown reference:
- Auth file touched: +20
- Billing file touched: +20
- Migration file touched: +15
- Security/crypto file: +15
- Dependency manifest (package.json): +10
- Config file: +10
- No tests when auth or billing is touched: +15 (bonus penalty)
- Score cap: 100

---

## Scenario 1 — Documentation only

**Branch:** `docs/update-readme`

**Files to change:**
- `README.md` — add a section explaining the permission model

**Expected score:** 10 (base)
**Expected risk level:** LOW
**Policy hits:** None

**Reviewer takeaway:**
Pure documentation change. No code paths touched. Safe to merge without review. MergeTorch should show a green check with no policy warnings.

---

## Scenario 2 — Dependency bump

**Branch:** `chore/bump-pg-version`

**Files to change:**
- `package.json` — bump `pg` from `8.11.3` to `8.12.0`

**Expected score:** ~30 (dependency +10, config +10, base 10)
**Expected risk level:** LOW
**Policy hits:** `default-dependencies-policy` → warning

**Reviewer takeaway:**
Dependency update. No logic changed. Dependency policy fires because `package.json` changed. Reviewer should verify no breaking changes in the `pg` changelog. Merge is safe after that check.

---

## Scenario 3 — Auth regression, no tests

**Branch:** `fix/session-expiry`

**Files to change:**
- `app/auth/session.ts` — change expiry from 86400s to 3600s (tighten session lifetime)

**Expected score:** ~45 (auth +20, no-tests-with-auth penalty +15, base 10)
**Expected risk level:** MEDIUM
**Policy hits:** `default-auth-policy` → error (auth file changed, no test file in PR)

**Reviewer takeaway:**
Session lifetime reduction is a breaking change for long-lived clients. Auth policy fires because `app/auth/**` was changed with no accompanying test. Reviewer must confirm the new timeout is intentional and that existing sessions are handled gracefully.

---

## Scenario 4 — Additive schema migration

**Branch:** `feat/add-audit-log-table`

**Files to change:**
- `supabase/migrations/002_create_audit_log.sql` — new file adding an `audit_log` table

**Expected score:** ~25 (migration +15, base 10)
**Expected risk level:** LOW
**Policy hits:** `default-schema-policy` → warning

**Reviewer takeaway:**
New table migration. Additive-only, no destructive operations. Schema policy fires to flag it for a DBA review. Reviewer should confirm the migration is idempotent and safe to run on production.

---

## Scenario 5 — Auth hardening with crypto helper, no tests

**Branch:** `feat/add-crypto-utils`

**Files to change:**
- `app/utils/crypto.ts` — new file: HMAC signing helpers wrapping Node.js `crypto`
- `app/auth/session.ts` — update to use the new crypto helpers

**Expected score:** ~60 (auth +20, security/crypto +15, no-tests penalty +15, base 10)
**Expected risk level:** MEDIUM
**Policy hits:** `default-auth-policy` → error

**Reviewer takeaway:**
Touches both auth and crypto. No tests included. Auth policy fires as error. The new crypto module is a new attack surface. Reviewer must read the HMAC implementation carefully before approving.

---

## Scenario 6 — Broad mixed-risk refactor

**Branch:** `refactor/billing-auth-overhaul`

**Files to change:**
- `app/auth/session.ts` — refactor token signing
- `app/auth/permissions.ts` — add new `billing:admin` permission
- `app/api/billing.ts` — use new permission
- `supabase/migrations/003_add_billing_plan_column.sql` — add `plan` column
- `package.json` — add `stripe` dependency

**Expected score:** 100 (capped) — auth +20, billing +20, migration +15, dependency +10, config +10, no-tests penalty +15 = 90, but no crypto/security, so ~90 before cap. If `stripe` also triggers billing: already counted.
**Expected risk level:** HIGH
**Policy hits:**
- `default-auth-policy` → error
- `default-dependencies-policy` → warning
- `default-schema-policy` → warning

**Reviewer takeaway:**
Every major risk dimension is touched in one PR: auth, billing, schema, and external dependency. This should not be merged as a single PR. Request it split into: (1) schema migration, (2) auth refactor with tests, (3) billing + Stripe separately. All three policies fire simultaneously.

---

## Scenario 7 — Safe utility refactor

**Branch:** `refactor/improve-logger`

**Files to change:**
- `app/utils/logger.ts` — add a `context` field to the JSON output, add `request_id` support

**Expected score:** 10 (base)
**Expected risk level:** LOW
**Policy hits:** None

**Reviewer takeaway:**
Low-risk utility change. No auth, billing, or security files touched. No schema changes. No dependency changes. MergeTorch should approve with a green check. Fast-merge candidate.

---

## Scenario 8 — Destructive migration + auth change

**Branch:** `fix/cleanup-legacy-auth`

**Files to change:**
- `app/auth/session.ts` — remove legacy `legacyVerify()` function
- `package.json` — remove `jsonwebtoken` dependency (replaced by built-in crypto)
- `supabase/migrations/004_drop_legacy_sessions.sql` — DROP TABLE legacy_sessions

**Expected score:** ~80 (auth +20, migration +15, dependency +10, config +10, no-tests penalty +15, base 10)
**Expected risk level:** HIGH
**Policy hits:**
- `default-auth-policy` → error
- `default-dependencies-policy` → warning
- `default-schema-policy` → warning

**Reviewer takeaway:**
Destructive migration (`DROP TABLE`) combined with auth changes and a dependency removal. All three policies fire. The `DROP TABLE` is irreversible. Reviewer must confirm the table is unused in production before approving the migration. Auth removal should have tests showing the new path works.
