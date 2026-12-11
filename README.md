# spec-repo

Specifications for ajanardhanan projects.

## Contents

- [`books-apis/`](books-apis/) — Specs for the Books API
  ([aws-serverless-books-api-sample](https://github.com/ajanardhanan/aws-serverless-books-api-sample)).
  - `requirements.md` — ISBN validation & duplicate prevention requirements
  - `design.md` — technical design
  - `tasks.md` — implementation plan

- [`governance/`](governance/) — Reusable templates and rules for managing specs at scale.
  - `cross-repo-rfc-template.md` — template for a change that touches a shared interface across repos
  - `component-metadata.schema.md` — per-component `component.yaml` schema that makes affected-parties lists generatable
  - `worked-example-isbn-cross-repo.md` — the ISBN change re-framed as a cross-repo RFC
