# Cross-Repo Change RFC: <short title>

> Use this template for any change to a **shared interface** (API, event schema,
> shared table/data format, auth flow) that is produced by one component and
> consumed by others. The unit of this document is the **contract**, not the repos.
>
> One driving squad owns this RFC. Per-repo task lists live in each repo and link
> back here. Delete the guidance blockquotes before publishing.

| Field | Value |
|-------|-------|
| RFC ID | `RFC-YYYY-NNN` |
| Status | Draft / In Review / Accepted / Rolling Out / Done / Superseded |
| Driving squad | |
| Author / DRI | |
| Created | YYYY-MM-DD |
| Target contract version | `vN` (from `vN-1`) |
| Tier | Significant (cross-squad interface change) |

## 1. Summary

> One paragraph: what contract is changing and why. No implementation detail.

## 2. The contract change

> Define the shared contract precisely, old → new. This is the source of truth;
> link to the versioned interface definition (OpenAPI file / event schema /
> table schema) rather than restating it informally.

- **Contract name / ID:** <e.g. `books.isbn.stored-format`, `BookCreatedEvent v2`>
- **Interface definition:** <link to OpenAPI / schema registry entry / schema file>
- **Before (`vN-1`):**
- **After (`vN`):**
- **Compatibility class:** backward-compatible additive / backward-compatible with
  deprecation / **breaking** (requires version bump + expand-contract).

## 3. Affected parties

> GENERATE this from the service catalog dependency graph (everything that
> produces or consumes the contract), then review by hand. Do not rely on memory.
> A wrong list here is the #1 cause of cross-repo production breaks.

| Repo / component | Squad | Role | Change required | Sign-off |
|------------------|-------|------|-----------------|----------|
| <producer repo> | | Producer | | ☐ |
| <consumer repo> | | Consumer | | ☐ |
| <consumer repo> | | Consumer | | ☐ |

> Every party must sign off on this contract change **before the Expand phase**.

## 4. Rollout plan (expand → migrate → contract)

> Cross-repo changes almost never deploy atomically. The change MUST be
> backward-compatible and sequenced. No flag-days.

### Phase 1 — Expand (producer)
> Producer supports BOTH old and new forms. Nothing breaks. Deployable alone.
- [ ] <repo>: add new form alongside old
- Exit criteria: producer emits/accepts both; telemetry in place to measure old-form usage.

### Phase 2 — Migrate (consumers, independent schedules)
> Each consumer moves to the new form on its own cadence. Coordinated by this checklist.
- [ ] <consumer repo>: switch to new form
- [ ] <consumer repo>: switch to new form
- Exit criteria: all consumers on new form; old-form usage telemetry at zero.

### Phase 3 — Contract (producer)
> Only after telemetry confirms the old form is unused.
- [ ] <repo>: remove old form; bump contract to `vN`
- Exit criteria: old form removed; schema registry updated; deprecation closed.

## 5. Backward compatibility & rollback

- How is the old form kept working during migration?
- What is the rollback for each phase? (Each phase must be independently reversible.)
- Data migration/backfill needed? If so, is it idempotent and re-runnable?

## 6. Enforcement

- [ ] Versioned interface definition updated (OpenAPI / schema registry / table schema).
- [ ] Consumer-driven contract tests cover every consumer in §3 (producer CI fails on break).
- [ ] Schema compatibility check wired into CI.

## 7. Verification

> How do we know, per phase, that it worked in production — not just that CI passed?
- Phase 1:
- Phase 2:
- Phase 3:

## 8. Per-repo task lists

| Repo | Link to local tasks |
|------|---------------------|
| | |

## 9. Decisions & alternatives

> Short. Record the trade-off and the rejected options. Consider linking/creating an ADR.
```