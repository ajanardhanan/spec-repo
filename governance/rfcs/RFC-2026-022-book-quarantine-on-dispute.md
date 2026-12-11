# Cross-Repo Change RFC: Book Quarantine on Loan Dispute (event-driven)

| Field | Value |
|-------|-------|
| RFC ID | `RFC-2026-022` |
| Status | Accepted |
| Driving squad | loans-platform |
| Author / DRI | (loans-platform DRI) |
| Created | 2026-12-11 |
| Target contract version | `book.quarantine.v1` (new, asynchronous) |
| Tier | Significant (new cross-service async contract + new IaC) |

## 1. Summary

When a loan is returned damaged (or is overdue past a grace period), the Loans API marks
the loan `RETURNED_DAMAGED` / `OVERDUE_DISPUTED` and **emits a domain event**. The Books
API consumes that event and **idempotently** moves the book to `QUARANTINED` (blocking new
checkouts until inspected), records an audit entry, and re-emits a `BookQuarantined` event
for downstream consumers. This is the first **asynchronous** cross-service contract between
these services (RFC-2026-021 was synchronous); the producer/consumer roles are **inverted**
— loans-api is the producer, books-api the consumer.

## 2. The contract change

- **Contract name / ID:** `book.quarantine.v1` (EventBridge domain events)
- **Transport:** a shared EventBridge event bus. Delivery is **at-least-once** → consumers
  MUST be idempotent.
- **Compatibility class:** additive (new event types + new `QUARANTINED` book state + new
  loan states). No existing endpoint contract is removed.

### Event: `BookQuarantineRequested` (produced by loans-api)

```
source:       "loans.api"
detail-type:  "BookQuarantineRequested"
detail: {
  "eventId":   string,    // UUID; stable dedup key (idempotency)
  "bookId":    string,    // the book's isbn
  "loanId":    string,
  "reason":    "RETURNED_DAMAGED" | "OVERDUE_DISPUTED",
  "disputedBy":string,    // borrower sub (or "system" for overdue sweeps)
  "occurredAt":string     // ISO-8601
}
```

### Event: `BookQuarantined` (produced by books-api, downstream fan-out)

```
source:       "books.api"
detail-type:  "BookQuarantined"
detail: {
  "eventId":    string,   // echoes the triggering request eventId
  "bookId":     string,
  "reason":     "RETURNED_DAMAGED" | "OVERDUE_DISPUTED",
  "quarantinedAt": string
}
```

### State additions

- **Books (`status`):** add `QUARANTINED`. A quarantined book blocks checkout — a
  reservation requires `expectedStatus = AVAILABLE`, so a quarantined book already fails
  the conditional PATCH; this RFC makes `QUARANTINED` an explicit, named state and ensures
  `update-status` accepts it as a valid target/current value. Only an inspection action
  (out of scope here; future `AVAILABLE` transition) clears it.
- **Loans (`status`):** add a loan lifecycle — `ACTIVE` (default on create) →
  `RETURNED` | `RETURNED_DAMAGED` | `OVERDUE_DISPUTED`. Add `dueDate` and `returnedAt`.

## 3. Affected parties

| Repo / component | Squad | Role | Change required | Sign-off |
|------------------|-------|------|-----------------|----------|
| aws-serverless-loans-api-sample | loans-platform | **Producer** | Loan lifecycle; `PATCH /loans/{loanId}/return`; emit `BookQuarantineRequested` | ☑ |
| aws-serverless-books-api-sample | books-platform | **Consumer** | EventBridge rule+handler → idempotent `QUARANTINED` + audit + re-emit `BookQuarantined`; accept `QUARANTINED` in status model | ☑ |
| (future) notifications / reporting | — | Downstream consumer | Subscribe to `BookQuarantined` (not built here) | n/a |

## 4. Rollout plan (expand → migrate → contract)

**Consumer-readiness before producer traffic.** Unlike RFC-2026-021 (sync, provider-first),
for an async event the safe order is: deploy the **consumer rule/handler first** (so events
aren't dropped), then enable the **producer** emission. Events to a bus with no matching
rule are silently discarded, so the consumer must exist before the producer emits.

### Phase 1 — Expand (books-api, consumer)
- [x] Add `QUARANTINED` to the status model (accept as valid in `update-status`).
- [x] Add EventBridge rule on `BookQuarantineRequested` → quarantine handler (idempotent,
  audit table, re-emit `BookQuarantined`).
- Exit criteria: consumer deployed; rule active; handler idempotent; no producer yet → no-op.

### Phase 2 — Migrate (loans-api, producer)
- [x] Add loan lifecycle + `PATCH /loans/{loanId}/return`; emit `BookQuarantineRequested`
  on damaged/disputed.
- Exit criteria: producer deployed with `events:PutEvents` to the shared bus; end-to-end
  damaged-return quarantines the book.

### Phase 3 — Contract / follow-on
- [ ] Overdue sweep (EventBridge Scheduler scanning loans past `dueDate` + grace) emitting
  the same event with `reason = OVERDUE_DISPUTED`, `disputedBy = "system"`. Deferred to a
  follow-up; the event contract already supports it.
- [ ] Real downstream notifier (SNS/email) subscribing to `BookQuarantined`.

## 5. Backward compatibility & rollback

- **Books:** existing books unaffected; `QUARANTINED` is only ever set via the new handler.
  Legacy rows still default to `AVAILABLE` on read.
- **Loans:** existing loans have no `status` → read-time default `ACTIVE`; no backfill.
- **Rollback:** disabling the EventBridge rule stops quarantining without affecting sync
  endpoints. The producer can be rolled back independently (stops emitting). Because the
  consumer is idempotent, re-enabling after a backlog replays safely.
- **No dual-write transaction:** the producer marks the loan and emits the event; the book
  state change happens asynchronously in the consumer. This is **eventual consistency** by
  design — a brief window where the loan is RETURNED_DAMAGED but the book is not yet
  QUARANTINED is acceptable and self-heals on delivery.

## 6. Enforcement

- [x] **Idempotency:** the consumer dedups on `detail.eventId` via a conditional write
  (`attribute_not_exists(eventId)`) to an audit/dedup table before quarantining; a replayed
  event is a no-op. This is the "idempotent audit trail".
- [x] Event schema documented here and mirrored in each repo's spec.
- [ ] (Future) EventBridge schema-registry entry + a contract test asserting the producer's
  emitted shape matches the consumer's expected shape.

## 7. Verification

- **Phase 1 (consumer):** unit test the quarantine handler — first event sets QUARANTINED +
  writes audit + emits BookQuarantined; a duplicate eventId is a no-op (no second write, no
  second emit); missing book handled gracefully.
- **Phase 2 (producer):** unit test `PATCH /loans/{loanId}/return` — damaged → loan
  RETURNED_DAMAGED + PutEvents called with correct detail; clean return → RETURNED + no
  event; not-found/authz paths.
- **End-to-end (deploy):** damaged return → within seconds the book is QUARANTINED; a
  subsequent `POST /loans` for that book returns 409 (quarantined blocks checkout);
  re-delivering the same event does not create a duplicate audit row.

## 8. Per-repo task lists

| Repo | Link to local tasks |
|------|---------------------|
| aws-serverless-loans-api-sample | `.kiro/specs/loan-return-dispute/tasks.md` |
| aws-serverless-books-api-sample | `.kiro/specs/book-quarantine/tasks.md` |

## 9. Decisions & alternatives

- **EventBridge vs synchronous call:** async chosen deliberately — quarantine is a reaction,
  not part of the return's request/response; decoupling lets downstream consumers fan out and
  isolates the return action from books-api availability.
- **Idempotency via dedup table vs natural idempotency:** a QUARANTINED set is naturally
  idempotent on the book, but the **audit trail** and the **re-emit** are not — dedup on
  `eventId` prevents duplicate audit rows and duplicate downstream events.
- **Consumer-first rollout:** events to a bus with no rule are dropped; deploy the rule
  before the producer emits.
- **Overdue sweep deferred:** the time-based trigger needs a scheduler; the event contract
  already accommodates it, so it is a clean phase-3 add without a contract change.
- **`eventId` as dedup key vs `loanId`:** `eventId` (per-emission UUID) lets legitimate
  re-disputes of the same loan be distinct events while still deduping true redeliveries.
