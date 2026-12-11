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
