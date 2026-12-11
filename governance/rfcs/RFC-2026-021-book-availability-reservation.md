# Cross-Repo Change RFC: Book Availability & Reservation Locking

| Field | Value |
|-------|-------|
| RFC ID | `RFC-2026-021` |
| Status | Accepted |
| Driving squad | books-platform |
| Author / DRI | (books-platform DRI) |
| Created | 2026-12-11 |
| Target contract version | `books.availability.v1` (new contract) |
| Tier | Significant (new cross-service interface) |

## 1. Summary

Introduce a **reservation (checkout) capability** spanning two services. The Books API
(provider) gains a book availability state (`status` + optimistic `version`) and endpoints
to read a single book and to atomically change its status. The Loans API (consumer)
reserves a book as part of creating a loan, relying on the provider's atomic conditional
update as the sole guard against double-booking. This is a new contract (`books.availability.v1`),
additive to the existing Books API; no existing Books API behavior is removed.

## 2. The contract change

- **Contract name / ID:** `books.availability.v1`
- **Interface definition:** OpenAPI fragment below; mirrored in each repo's spec.
- **Identity note:** the Books API keys books on **`isbn`** (table PK). For this contract
  the book identifier `{id}` / `bookId` **is the book's `isbn`**. The response field is
  named `id` and carries the `isbn` value.

### New provider endpoints

```
GET /books/{id}
  200 -> { "id": string, "title": string, "author": string,
           "status": "AVAILABLE" | "CHECKED_OUT", "version": number }
  404 -> book not found

PATCH /books/{id}/status            (authenticated: Cognito, shared pool)
  body: { "status": "AVAILABLE" | "CHECKED_OUT",
          "expectedStatus": "AVAILABLE" | "CHECKED_OUT" }
  200 -> status changed (returns new { ..., status, version })
  404 -> book not found
  409 -> expectedStatus did not match current status (lost race / already in target state)
  400 -> invalid body
```

### Schema change (BooksTable)

- Add `status` (String: `AVAILABLE` | `CHECKED_OUT`) and `version` (Number) attributes.
- **Backward compatible:** existing items have neither attribute. Reads treat a missing
  `status` as `AVAILABLE` and a missing `version` as `0`. No backfill required to go live;
  an optional idempotent backfill can set explicit values later.

- **Before:** no availability concept; `GET /books/{id}` and `PATCH .../status` do not exist.
- **After (`books.availability.v1`):** single-book read + atomic conditional status change.
- **Compatibility class:** backward-compatible **additive**. Existing `POST /books` and
  `GET /books` are unchanged (new books default `status=AVAILABLE`, `version=0`).

## 3. Affected parties

> Generated from the (would-be) catalog dependency graph for `books.availability.v1`,
> then reviewed. With `component.yaml` present, books-create/get would declare
> `provides: books.availability.v1` and loans-create would declare `consumes`.

| Repo / component | Squad | Role | Change required | Sign-off |
|------------------|-------|------|-----------------|----------|
| aws-serverless-books-api-sample | books-platform | **Producer** | Add `status`/`version`; add `GET /books/{id}` + `PATCH /books/{id}/status` (conditional update → 409) | ☑ |
| aws-serverless-loans-api-sample | loans-platform | **Consumer** | `POST /loans` calls `GET` + conditional `PATCH`; compensation on loan-write failure | ☑ |

## 4. Rollout plan (expand → migrate → contract)

**Provider ships first.** The consumer calls endpoints that must already exist.

### Phase 1 — Expand (books-api, provider)
- [x] Add `status`/`version` to the schema with read-time defaults (missing → `AVAILABLE`/`0`).
- [x] Add `GET /books/{id}` and `PATCH /books/{id}/status` (conditional update).
- [x] `POST /books` sets `status=AVAILABLE`, `version=0` on new books.
- Exit criteria: provider deployed; new endpoints live; existing endpoints unchanged;
  existing rows readable (defaulted).

### Phase 2 — Migrate (loans-api, consumer)
- [x] Implement the `POST /loans` reservation saga against the new endpoints.
- Exit criteria: loans-api deployed pointing at the provider's base URL + shared Cognito pool.

### Phase 3 — Contract (cleanup)
- [ ] Optional idempotent backfill to materialize `status`/`version` on pre-existing books.
- Exit criteria: all books carry explicit `status`/`version` (optional; defaults make this
  non-urgent).

## 5. Backward compatibility & rollback

- **Old rows:** readable throughout — missing `status`/`version` defaulted on read. No
  flag-day, no required backfill.
- **Rollback:** provider endpoints are additive; removing them does not affect `POST`/`GET
  /books`. Consumer is independently reversible (loans-api can be rolled back without
  touching books-api). The reservation itself is rolled back at runtime by the
  **compensating `PATCH`** in loans-api if the loan write fails.
- **Backfill:** optional, idempotent (set `status=AVAILABLE`, `version=0` only where absent).

## 6. Enforcement

- [x] Contract documented here and in each repo's spec.
- [x] **Atomicity is enforced in the data layer:** `PATCH /books/{id}/status` uses a
  DynamoDB conditional update (`attribute_exists(isbn) AND #status = :expectedStatus`),
  so concurrent checkouts cannot both succeed — the loser gets 409. The `GET` availability
  check in the consumer is a fast-fail convenience and is **not** the lock (TOCTOU by design).
- [x] Consumer unit tests stub the Books client and assert the saga incl. the 409-at-PATCH
  race path and the compensation path.
- [ ] (Future) consumer-driven contract test wired into the provider's CI.

## 7. Verification

- **Phase 1 (provider):** unit tests for `GET`/`PATCH` incl. 404/409/400; `POST /books`
  defaults status/version; existing `GET /books` unchanged. Live: new book → AVAILABLE;
  PATCH AVAILABLE→CHECKED_OUT ok; second PATCH with expected=AVAILABLE → 409.
- **Phase 2 (consumer):** POST /loans happy path 201; already-checked-out → 409; missing →
  404; loan-write failure → compensating PATCH restores AVAILABLE and returns 502.
- **End-to-end:** two concurrent POST /loans for the same book → exactly one 201, one 409;
  book ends CHECKED_OUT with a single loan row.

## 8. Per-repo task lists

| Repo | Link to local tasks |
|------|---------------------|
| aws-serverless-books-api-sample | `.kiro/specs/book-availability-status/tasks.md` |
| aws-serverless-loans-api-sample | implemented in initial scaffold; see repo README "Reservation saga" |

## 9. Decisions & alternatives

- **Sync HTTP vs EventBridge:** chose synchronous HTTP — the "return 409 to the caller if
  already checked out" flow is inherently request/response; events would add complexity
  without benefit here.
- **JWT propagation vs M2M credential:** chose to propagate the borrower's Cognito JWT to
  the provider (shared user pool) to keep the sample lightweight; a dedicated M2M
  credential (SigV4 / client-credentials) is the production-grade alternative.
- **Optimistic `version`:** included so the conditional update can key on version as well
  as status if future transitions need it; current `PATCH` conditions on `status` and
  increments `version`.
- **`bookId` = `isbn`:** avoids introducing a second identifier; the Books table PK is
  `isbn`, surfaced as `id` in this contract.
- **Saga vs distributed transaction:** chose a compensating-action saga (reserve → write →
  compensate-on-failure); DynamoDB cannot span the cross-service boundary transactionally.
