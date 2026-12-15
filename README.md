# spec-repo

Cross-cutting specification governance for ajanardhanan projects.

> **Source of truth for feature specs is the owning application repo** (specs-in-code,
> under `.kiro/specs/`), not this repo. For example, the Books API ISBN spec lives in
> [aws-serverless-books-api-sample `.kiro/specs/`](https://github.com/ajanardhanan/aws-serverless-books-api-sample/tree/main/.kiro/specs/isbn-duplicate-prevention).
> This repo holds org-wide governance artifacts and (in future) a *generated*,
> read-only catalog aggregated from the app repos — it is not a place to hand-copy
> feature specs.

## Contents

- [`governance/`](governance/) — Reusable templates and rules for managing specs at scale.
  - `cross-repo-rfc-template.md` — template for a change that touches a shared interface across repos
  - `component-metadata.schema.md` — per-component `component.yaml` schema that makes affected-parties lists generatable
  - `worked-example-isbn-cross-repo.md` — the ISBN change re-framed as a cross-repo RFC

## Cross-repo RFCs

These coordinate a change across the Books API and Loans API (producer/consumer, rollout).

- [RFC-2026-021 — Book Availability & Reservation](governance/rfcs/RFC-2026-021-book-availability-reservation.md) (sync: books-api provider, loans-api consumer)
- [RFC-2026-022 — Book Quarantine on Loan Dispute](governance/rfcs/RFC-2026-022-book-quarantine-on-dispute.md) (async/EventBridge: loans-api producer, books-api consumer)

## Where the feature specs live (source of truth = app repos)

- **Books API** — [`.kiro/specs/`](https://github.com/ajanardhanan/aws-serverless-books-api-sample/tree/main/.kiro/specs): `isbn-duplicate-prevention`, `book-availability-status`, `book-quarantine`
- **Loans API** — [`.kiro/specs/`](https://github.com/ajanardhanan/aws-serverless-loans-api-sample/tree/main/.kiro/specs): `book-reservation`, `loan-return-dispute`, `borrower-eligibility`

Each app repo also has a root-level `SPECS.md` index for quick navigation.
