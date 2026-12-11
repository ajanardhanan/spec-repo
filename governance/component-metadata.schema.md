# Component Metadata

Every component (repo or deployable unit) carries a machine-readable metadata file
at a **fixed path** — recommended `component.yaml` at the repo root. CI fails the
build if it is missing or invalid. This file is the backbone of the whole system:
it drives ownership, discovery, and — critically — the **generatable affected-parties
list** for cross-repo changes (you can only auto-answer "who consumes X" if every
component declares what it provides and consumes).

## Why it exists

- **Ownership:** no component without an owning squad.
- **Discovery:** the service catalog is generated from these files.
- **Dependency graph:** `provides` + `consumes` across all components form the graph
  that generates the affected-parties list in a cross-repo RFC.
- **Drift detection:** `specs` links let tooling flag specs whose component changed
  but spec did not.

## Schema

```yaml
# component.yaml  (repo root)
apiVersion: v1
kind: Component

metadata:
  name: books-create                 # unique, stable id
  displayName: Create Book Function
  description: Lambda that validates and persists a new book.

ownership:
  squad: books-platform              # REQUIRED. Build fails without it.
  slack: "#books-platform"
  oncall: books-platform-oncall      # pager/rotation id

classification:
  tier: standard                     # trivial | standard | significant
  lifecycle: production              # experimental | production | deprecated
  dataSensitivity: internal          # public | internal | confidential | pii

# Interfaces this component PROVIDES (makes the component a "producer").
provides:
  - id: api.books.v1                  # stable contract id
    type: rest-api                    # rest-api | event | table | auth-flow | library
    definition: ./openapi/books.yaml  # link to the versioned definition
    version: v1
  - id: books.isbn.stored-format      # even implicit data contracts get an id
    type: table
    definition: ./docs/isbn-contract.md
    version: v1

# Interfaces this component CONSUMES (makes it a "consumer" of those contracts).
# This is what lets the affected-parties list be generated instead of guessed.
consumes:
  - id: books.isbn.stored-format
    version: v1
  - id: api.cognito.user-pool.v1
    version: v1

# Links to specs/ADRs. Source of truth is specs-in-code; the catalog aggregates these.
specs:
  requirements: ./.kiro/specs/*/requirements.md
  design: ./.kiro/specs/*/design.md
  adrs: ./docs/adr/

# Optional: declared dependencies on other components by name (for the graph).
dependsOn:
  - books-table
  - cognito-user-pool
```

## Field rules

| Field | Required | Notes |
|-------|----------|-------|
| `metadata.name` | yes | Unique, stable, never reused. |
| `ownership.squad` | yes | **CI fails if absent.** The single non-negotiable field. |
| `classification.tier` | yes | Drives how much spec process applies. |
| `provides[].id` / `consumes[].id` | yes if present | Must match a real contract id. Producer/consumer link is by id. |
| `provides[].definition` | yes for `provides` | Must point at a versioned interface definition under CI compatibility checks. |

## What tooling does with it

- **Catalog:** aggregate all `component.yaml` into a searchable portal entry per component.
- **Affected-parties generation:** for contract id `X`, affected parties =
  `{ components where X in provides } ∪ { components where X in consumes }`.
  This populates §3 of the cross-repo RFC automatically.
- **Orphan check:** a `consumes` id with no matching `provides` anywhere → broken/implicit
  dependency → warn.
- **Staleness:** component has N commits since its linked specs last changed → flag for review.

## The one rule

Declare **every** shared interface — including implicit data formats — as a
`provides`/`consumes` contract with an id. The ISBN stored-format break happened
because that contract was implicit and therefore invisible to any graph. If it had
an id and the pre-traffic hook declared it under `consumes`, the affected-parties
list would have named the hook automatically.
```