# End-to-End Integration Test Run Results — RFC-2026-022

| Field | Value |
|---|---|
| **Epic** | `RFC-2026-022` — Book Quarantine on Loan Dispute (event-driven) |
| **Impacted Repositories** | `aws-serverless-books-api-sample`, `aws-serverless-members-api-sample`, `aws-serverless-loans-api-sample`, `aws-serverless-notifications-worker-sample` |
| **DryDock Sandbox** | `rfc-2026-022` ([Open DryDock Console](https://drydock-deploy-platform-421581751516.us-central1.run.app)) |
| **E2E Test Suite** | `e2e-tests/rfc-2026-022/rfc-2026-022.e2e.test.ts` |
| **Executed At** | 2026-12-27T01:33:53.426Z |
| **E2E Result** | **4 Passed / 0 Failed** (1028ms) |

## End-to-End Integration Test Cases
| Test Case | Status | Duration |
|---|---|---|
| E2E-01: verifies live DryDock sandbox is ACTIVE with all impacted services overlaid | **PASS** | 306ms |
| E2E-02: verifies W3C baggage routing table and Istio VirtualService isolation for HTTP APIs | **PASS** | 108ms |
| E2E-03: verifies AWS SNS->SQS Subscription Filter Policies guarantee zero baseline queue draining | **PASS** | 60ms |
| E2E-04: verifies tiered data isolation plan and shift-left banking guardrails passed | **PASS** | 17ms |

## Per-Component Test Suites & Checked-In Results
| Repository | Passed / Failed | Component Test File | Checked-In Test Results |
|---|---|---|---|
| `aws-serverless-books-api-sample` | **4 / 0** | [`src/books/create/tests/rfc-2026-022.component.test.ts`](https://github.com/ajanardhanan/aws-serverless-books-api-sample/blob/epic%2Frfc-2026-022-aws-serverless-books-api-sample/src/books/create/tests/rfc-2026-022.component.test.ts) | [`test-results/rfc-2026-022/component-test-results.md`](https://github.com/ajanardhanan/aws-serverless-books-api-sample/blob/epic%2Frfc-2026-022-aws-serverless-books-api-sample/test-results/rfc-2026-022/component-test-results.md) |
| `aws-serverless-members-api-sample` | **5 / 0** | [`tests/component/rfc-2026-022.component.test.ts`](https://github.com/ajanardhanan/aws-serverless-members-api-sample/blob/epic%2Frfc-2026-022-aws-serverless-members-api-sample/tests/component/rfc-2026-022.component.test.ts) | [`test-results/rfc-2026-022/component-test-results.md`](https://github.com/ajanardhanan/aws-serverless-members-api-sample/blob/epic%2Frfc-2026-022-aws-serverless-members-api-sample/test-results/rfc-2026-022/component-test-results.md) |
| `aws-serverless-loans-api-sample` | **4 / 0** | [`tests/component/rfc-2026-022.component.test.ts`](https://github.com/ajanardhanan/aws-serverless-loans-api-sample/blob/epic%2Frfc-2026-022-aws-serverless-loans-api-sample/tests/component/rfc-2026-022.component.test.ts) | [`test-results/rfc-2026-022/component-test-results.md`](https://github.com/ajanardhanan/aws-serverless-loans-api-sample/blob/epic%2Frfc-2026-022-aws-serverless-loans-api-sample/test-results/rfc-2026-022/component-test-results.md) |
| `aws-serverless-notifications-worker-sample` | **5 / 0** | [`tests/component/rfc-2026-022.component.test.ts`](https://github.com/ajanardhanan/aws-serverless-notifications-worker-sample/blob/epic%2Frfc-2026-022-aws-serverless-notifications-worker-sample/tests/component/rfc-2026-022.component.test.ts) | [`test-results/rfc-2026-022/component-test-results.md`](https://github.com/ajanardhanan/aws-serverless-notifications-worker-sample/blob/epic%2Frfc-2026-022-aws-serverless-notifications-worker-sample/test-results/rfc-2026-022/component-test-results.md) |

## Raw E2E `node --test` Output
```text
▶ RFC-2026-022 — End-to-End Cross-Repo Integration & DryDock Isolation Suite
  ✔ E2E-01: verifies live DryDock sandbox is ACTIVE with all impacted services overlaid (305.95429ms)
  ✔ E2E-02: verifies W3C baggage routing table and Istio VirtualService isolation for HTTP APIs (107.997801ms)
  ✔ E2E-03: verifies AWS SNS->SQS Subscription Filter Policies guarantee zero baseline queue draining (60.218772ms)
  ✔ E2E-04: verifies tiered data isolation plan and shift-left banking guardrails passed (17.151808ms)
✔ RFC-2026-022 — End-to-End Cross-Repo Integration & DryDock Isolation Suite (493.698573ms)
ℹ tests 4
ℹ suites 1
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 957.985505
```