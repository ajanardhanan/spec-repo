# Cross-Repo Change RFC (RFC-LIB-301-v1): Book Waitlist Hold Grace Window & SMS Reminder
**Author Agent:** AWS Kiro | **GitHub Org:** `github.com/ajanardhanan` (github-live) | **Template:** `ajanardhanan/spec-repo/governance/cross-repo-rfc-template.md` | **Revision:** v1

## 1. Summary
Add a 4-hour grace window before expiring book waitlist holds and send an SMS reminder to the queued borrower.

## 2. Governance & Live GitHub Context Inspected
- **GitHub Organization:** https://github.com/ajanardhanan (5 Book Library repositories inspected)
- **Governance & Skills Loaded (9):** `ajanardhanan/spec-repo/governance/cross-repo-rfc-template.md`, `ajanardhanan/spec-repo/governance/component-metadata.schema.md`, `ajanardhanan/aws-serverless-books-api-sample/AGENTS.md`, `ajanardhanan/aws-serverless-books-api-sample/SPECS.md`, `ajanardhanan/aws-serverless-members-api-sample/drydock.yaml`, `ajanardhanan/aws-serverless-loans-api-sample/AGENTS.md`, `ajanardhanan/aws-serverless-loans-api-sample/SPECS.md`, `ajanardhanan/aws-serverless-fines-worker-sample/drydock.yaml`

## 3. Affected Parties (Discovered by RFC Analysis in Dependency Order)
| Repository | Domain | Role | Data Stores | Change Required |
|---|---|---|---|---|
| `aws-serverless-books-api-sample` | book-catalog | Producer | DynamoDB, SNS->SQS | Updates book inventory/catalog status, ISBN/availability state, or hold/quarantine lifecycle (DynamoDB + SAM API) |
| `aws-serverless-members-api-sample` | accounts | Producer | Aurora PostgreSQL, Redis | Updates member profile, eligibility/suspension status, and penalty balance (Aurora PostgreSQL + Redis prefix cache) |
| `aws-serverless-loans-api-sample` | book-catalog | Consumer | DynamoDB | Updates loan checkout/return/reservation orchestration and emits domain events (DynamoDB + Books/Members API calls) |
| `aws-serverless-notifications-worker-sample` | communications | Async Worker | DynamoDB, SNS->SQS | Updates async SNS->SQS member Email/SMS and Ops alert templates with idempotent delivery receipts |

## 4. Rollout Plan (Expand -> Migrate -> Contract per spec-repo governance)
- **Phase 1 — Expand (Producers):** `aws-serverless-books-api-sample`, `aws-serverless-members-api-sample` add backward-compatible schema/fields & telemetry.
- **Phase 2 — Migrate (Consumers & Workers):** `aws-serverless-loans-api-sample`, `aws-serverless-notifications-worker-sample` adopt new contract & SNS event attributes.
- **Phase 3 — Contract:** Remove deprecated fields once old-form telemetry reaches zero.

## 5. EARS Requirements & DryDock Sandbox Isolation
- R-LIB-301-01: WHEN a library request carries baggage sandbox-id, services (aws-serverless-books-api-sample, aws-serverless-members-api-sample, aws-serverless-loans-api-sample, aws-serverless-notifications-worker-sample) SHALL isolate state and propagate W3C baggage.
- R-LIB-301-02: IF an async SNS event includes sandbox_id, THEN baseline SQS workers SHALL drop it via SNS Subscription Filter Policy (zero draining).
- R-LIB-301-03: WHILE the ephemeral sandbox runs under k6 load, p99 latency SHALL remain <= 120ms across all library APIs.
- **Sync Routing:** Propagate W3C `baggage: sandbox-id=<id>` across Books / Members / Loans API calls.
- **Async Events:** Stamp SNS `MessageAttributes.sandbox_id` and isolate Fines / Notifications SQS consumers via AWS-native SNS Filter Policies.