# Cross-Repo Change RFC: Waitlist Holds & Pickup Reservation

| Field | Value |
|-------|-------|
| RFC ID | `RFC-2026-023` |
| Status | Accepted |
| Driving squad | books-platform |
| Author / DRI | (books-platform DRI) |
| Created | 2026-12-15 |
| Target contract version | `books.holds.v1` (extends `books.availability.v1`) |
| Tier | Significant (new book state + hold queue + claim contract) |

## 1. Summary

Users can join a **waitlist** on a checked-out book (`POST /books/{id}/holds`). When the
active borrower returns it, the book does NOT become publicly `AVAILABLE`; instead it enters
`HOLD_PENDING_PICKUP`, **reserved exclusively for the next user in line for 24 hours**. Only
that user may check it out (`POST /loans`) during the window. If they don't claim it in
time, the hold **expires** and the book advances to the next person in line (or becomes
`AVAILABLE` if the queue is empty).

**Ownership:** books-api owns the holds/waitlist and the book state machine (holds are
book-availability state). loans-api is the **consumer**: it reads the book's hold status and
enforces the claim rule in `POST /loans`, and it triggers the "release on return" via a
books-api endpoint. Expiry is **lazy / on-read** (evaluated whenever the book is read or a
claim is attempted), so the claim path is always correct without a scheduler; a periodic
sweep is a documented phase-2 backstop.

## 2. The contract change (`books.holds.v1`)

### Book state machine (adds two states)

```
AVAILABLE ──checkout──► CHECKED_OUT ──return(no holds)──► AVAILABLE
                              │
                         return(holds exist)
                              ▼
                      HOLD_PENDING_PICKUP(heldFor=U, expiresAt=now+24h)
                        │                    │
             claim by U (POST /loans)   expiry OR claim-attempt by other, on-read:
                        ▼                    ├─ queue non-empty ► HOLD_PENDING_PICKUP(next, +24h)
                   CHECKED_OUT               └─ queue empty     ► AVAILABLE
```

Plus `QUARANTINED` (RFC-2026-022) remains terminal-ish/unaffected.

### New / changed endpoints (books-api, provider)

```
POST /books/{id}/holds            (Cognito)
  Join the waitlist for a CHECKED_OUT book.
  201 -> { bookId, userId, position }          (idempotent: re-join returns existing position)
  409 -> book is not CHECKED_OUT (AVAILABLE: just borrow; QUARANTINED/HOLD_*: not joinable)
  409 -> caller currently holds the book (can't waitlist your own active loan)   [best-effort]
  404 -> book not found

GET /books/{id}   (extended DTO)
  200 -> { id, title, author, status, version, heldFor?, holdExpiresAt?, holdsCount }
         status may now be HOLD_PENDING_PICKUP; heldFor/holdExpiresAt present in that state.
  (Lazy expiry: a GET that observes an expired hold advances the queue before responding.)

POST /books/{id}/release          (Cognito; called by loans-api on an OK return)
  Atomically: if a waitlist exists -> HOLD_PENDING_PICKUP(next, +24h); else -> AVAILABLE.
  200 -> resulting { status, heldFor?, holdExpiresAt? }
  (Replaces the loans-api "PATCH status AVAILABLE" release step for OK returns.)

PATCH /books/{id}/status          (unchanged for checkout; see claim rule below)
  Checkout transition now also accepts expectedStatus = HOLD_PENDING_PICKUP when the caller
  is the held user (enforced by loans-api passing the claim; see §claim).
```

### Hold store (books-api)

A `HoldsTable` (or hold records) keyed by `bookId` + ordered position (createdAt). The book
item carries `status`, `heldFor`, `holdExpiresAt` for the active pickup reservation.

### Claim rule (loans-api, consumer, in POST /loans)

```
on POST /loans {bookId} by user U:
  read GET /books/{bookId}   (this read also triggers lazy expiry on the provider side)
  if status == AVAILABLE           -> normal reserve (existing flow)
  if status == HOLD_PENDING_PICKUP:
       if heldFor == U             -> claim: reserve with expectedStatus HOLD_PENDING_PICKUP
       else                        -> 409 (reserved for another borrower)
  if status == CHECKED_OUT/QUARANTINED -> existing 409
  (eligibility gate from borrower-eligibility still applies to U before any of this)
```

- **Compatibility class:** additive. Existing `AVAILABLE/CHECKED_OUT` flows unchanged;
  `HOLD_PENDING_PICKUP` is new; the return path changes from "always AVAILABLE" to
  "release decides", which is the intended behavior change.

## 3. Affected parties

| Repo / component | Squad | Role | Change | Sign-off |
|------------------|-------|------|--------|----------|
| aws-serverless-books-api-sample | books-platform | **Provider / owner** | Holds store; `POST /books/{id}/holds`; `POST /books/{id}/release`; `HOLD_PENDING_PICKUP` state + `heldFor`/`holdExpiresAt`; lazy expiry on read; claim transition | ☑ |
| aws-serverless-loans-api-sample | loans-platform | **Consumer** | On OK return call `/release` instead of PATCH AVAILABLE; in `POST /loans` enforce the claim rule (only `heldFor` may claim a HOLD_PENDING_PICKUP book) | ☑ |

## 4. Rollout plan (expand → migrate → contract)

Provider-first (synchronous contract, like RFC-2026-021): the endpoints must exist before
loans-api calls them.

### Phase 1 — Provider (books-api)
- [x] Holds store + `POST /books/{id}/holds` (join, idempotent, only when CHECKED_OUT).
- [x] `HOLD_PENDING_PICKUP` + `heldFor`/`holdExpiresAt`; extend `GET /books/{id}` DTO.
- [x] `POST /books/{id}/release` (holds→HOLD_PENDING_PICKUP next / else AVAILABLE).
- [x] Lazy on-read expiry; claim transition accepts expectedStatus HOLD_PENDING_PICKUP.
- Exit: endpoints live; existing flows unchanged; a book with no holds still returns AVAILABLE on release.

### Phase 2 — Consumer (loans-api)
- [x] OK return calls `POST /books/{id}/release` (not PATCH AVAILABLE).
- [x] `POST /loans` claim rule: only `heldFor` may claim a HOLD_PENDING_PICKUP book; others 409.
- Exit: end-to-end hold → return → exclusive pickup → claim works.

### Phase 3 — follow-on
- [ ] Periodic expiry sweep (EventBridge Scheduler) as a backstop to lazy expiry so a held
  book that nobody reads still advances; not required for claim-path correctness.
- [ ] `DELETE /books/{id}/holds` (leave the waitlist); hold notifications.

## 5. Backward compatibility & rollback

- Books with no holds behave exactly as before (release → AVAILABLE). Existing stored books
  have no hold fields → treated as no holds.
- The return behavior change (AVAILABLE → release-decides) is the point of the feature; a
  book with an empty waitlist is still released to AVAILABLE, so the common case is
  unchanged.
- Rollback: loans-api can revert to PATCH-AVAILABLE-on-return independently; books-api hold
  endpoints are additive and removable without affecting checkout/return.
- Lazy expiry means no background job is required for correctness; disabling the (future)
  sweep has no correctness impact.

## 6. Enforcement / correctness

- **Atomicity of the claim:** checkout of a HOLD_PENDING_PICKUP book uses a conditional
  update requiring `status = HOLD_PENDING_PICKUP AND heldFor = :caller` — so two users can't
  both claim, and a non-held user can't claim. Same atomic-lock principle as checkout.
- **Lazy expiry correctness:** any read/claim that sees `holdExpiresAt < now` advances the
  queue (atomically) before deciding — so an expired hold never blocks the next person, even
  with no sweep.
- **Idempotent join:** joining twice returns the existing position (conditional put on
  (bookId,userId)); no duplicate queue entries.

## 7. Verification

- Provider units: join only when CHECKED_OUT (else 409); idempotent re-join; release with
  holds → HOLD_PENDING_PICKUP(next,+24h); release without holds → AVAILABLE; GET exposes
  heldFor/holdExpiresAt; lazy expiry advances an expired hold on read; claim transition
  conditional on heldFor.
- Consumer units: OK return calls /release; POST /loans claim allowed for heldFor, 409 for
  others; eligibility still enforced for the held user.
- E2E (deploy): U1 checks out; U2,U3 join holds; U1 returns → book HOLD_PENDING_PICKUP for
  U2; U3's POST /loans → 409; U2's POST /loans → 201; (or) let 24h lapse (simulate via
  expired holdExpiresAt) → next read advances to U3.

## 8. Per-repo task lists

| Repo | Link |
|------|------|
| aws-serverless-books-api-sample | `.kiro/specs/book-waitlist-holds/tasks.md` |
| aws-serverless-loans-api-sample | `.kiro/specs/loan-hold-claim/tasks.md` |

## 9. Decisions & alternatives

- **books-api owns holds:** holds are book-availability state; the endpoint is `/books/{id}/holds`
  and `heldFor`/expiry live next to `status` that enforces it. loans-api stays a thin consumer.
- **Release endpoint vs loans-api orchestration:** a single `/release` keeps the "holds →
  HOLD_PENDING_PICKUP vs AVAILABLE" decision atomic and entirely in the owner; loans-api
  doesn't need to know the waitlist.
- **Lazy on-read expiry vs scheduler:** lazy expiry makes the claim path correct with zero
  background infra; a book only "lingers" in an expired-but-unobserved hold until the next
  read, which is harmless because any claim/read resolves it. Scheduler sweep is a phase-2
  backstop for visibility, not correctness.
- **Claim still subject to eligibility:** the held user must pass the borrower-eligibility
  gate (≤3 active loans, no unpaid fines); the hold grants exclusivity, not an exemption.
- **Can't hold your own active loan; holds only on CHECKED_OUT:** matches the product intent
  (AVAILABLE → just borrow; the waitlist is for contended books).
