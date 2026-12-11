# Worked Example: ISBN Change as a Cross-Repo RFC

This re-frames the real ISBN validation/normalization change as a cross-repo RFC,
to show how the process would have **caught at design time** the break that we
instead discovered at deploy time (a CodeDeploy rollback).

## What actually happened (the un-governed version)

The change was treated as local to one component (`books-create`): require a
validated `isbn` and store it in a **canonical normalized form** (strip hyphens/
spaces, e.g. `978-0-13-110362-7` → `9780131103627`).

But a second component, the **pre-traffic smoke-test hook** (`books-create-pre-traffic`),
shared an *implicit contract*: it wrote a test book and then read it back **by the
raw, hyphenated key**. After normalization, `books-create` stored the normalized key
while the hook looked up the hyphenated key — the read missed, the smoke test failed,
and CodeDeploy rolled the deployment back.

Root cause in governance terms: **an implicit shared contract (the stored ISBN key
format) with an undeclared consumer.** No affected-parties list, no compatibility
step. The rollback was the cheap version of the lesson; across four repos it would
have been a production incident.

---

## The same change as an RFC

| Field | Value |
|-------|-------|
| RFC ID | `RFC-2026-014` |
| Status | (example) Accepted |
| Driving squad | books-platform |
| Target contract version | `books.isbn.stored-format v2` (from v1) |
| Tier | Significant (shared data-format contract) |

### 1. Summary
Introduce validated, canonical ISBN storage. The **stored ISBN key format** changes
from "as submitted" to "normalized (digits only, `X` uppercased)". This is a shared
data contract, so it is coordinated across every component that reads or writes that key.

### 2. The contract change
- **Contract id:** `books.isbn.stored-format`
- **Definition:** `books-create/docs/isbn-contract.md`
- **Before (v1):** ISBN stored verbatim as submitted (hyphens/spaces preserved).
- **After (v2):** ISBN stored in canonical normalized form; writes are conditional
  (`attribute_not_exists(isbn)`) to prevent overwrite.
- **Compatibility class:** **breaking** for any consumer that keys on the raw value →
  requires expand/contract.

### 3. Affected parties — *generated from the catalog*
> With `component.yaml` present, a query for `books.isbn.stored-format` returns:

| Repo / component | Squad | Role | Change required | Sign-off |
|------------------|-------|------|-----------------|----------|
| books-create | books-platform | Producer | Validate + normalize on write | ☑ |
| books-create-pre-traffic | books-platform | **Consumer** | Look up by normalized key | ☑ |
| books-get-all | books-platform | Consumer (read-through) | None (returns stored value as-is) | ☑ |

> **This row — `books-create-pre-traffic` as a consumer — is the one that was missing.**
> In the un-governed version nobody listed it, so nobody updated its lookup. The
> generated affected-parties list names it automatically *because the hook would
> declare `consumes: books.isbn.stored-format`.*

### 4. Rollout plan (expand → migrate → contract)

Because producer and the pre-traffic hook ship in the **same deploy unit** here, the
practical sequencing rule is: **update the consumer's lookup in the same coordinated
change that introduces normalization** — never introduce the new write format while a
consumer still reads the old one.

- **Phase 1 — Expand:** `books-create` accepts both raw and normalized input and
  normalizes on write. (Reads of existing raw-keyed rows still work.)
- **Phase 2 — Migrate consumers:** update `books-create-pre-traffic` to look up the
  **normalized** key. *(This is the step whose absence caused the rollback.)*
- **Phase 3 — Contract:** backfill/normalize any pre-existing raw-keyed rows if needed;
  close out v1. (In the real change there was no production data to migrate, so this
  was a no-op — but the RFC forces you to *decide* that, not assume it.)

### 5. Backward compatibility & rollback
- Existing rows written under v1 (raw keys) are returned as-is by `get-all`; no silent
  corruption. A backfill is optional and idempotent.
- Each phase independently reversible. The CodeDeploy PreTraffic hook itself is the
  per-deploy rollback safety net — which is exactly why it must be updated *as part of*
  the contract change, not after.

### 6. Enforcement
- [x] Contract documented and versioned (`books.isbn.stored-format v2`).
- [x] **Contract test:** a test asserting "a book written then read back by the
  normalized key is found" — run in CI. This is the check that would have failed in the
  producer's pipeline *before merge*, instead of in CodeDeploy at deploy time.
- [x] Pre-traffic smoke test uses a valid, already-normalized fixture.

### 7. Verification (what we actually ran)
- New valid ISBN → 201; duplicate → 409; **hyphenated form of same ISBN → 409**
  (proves normalization defeats formatting-based duplicates); malformed → 400; missing
  → 400; stored value normalized, single copy. Confirmed live against staging.

---

## The lesson in one line

The break was an **implicit shared contract with an undeclared consumer.** Give the
contract an id, make every consumer declare it in `component.yaml`, generate the
affected-parties list, and bind it with a contract test — and the failure moves from
"production rollback" to "red CI check before merge."
```