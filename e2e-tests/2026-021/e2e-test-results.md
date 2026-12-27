# End-to-End Integration Test Run Results — 2026-021

| Field | Value |
|---|---|
| **Epic** | `2026-021` — Book Availability & Reservation Locking |
| **Impacted Repositories** | `aws-serverless-books-api-sample`, `aws-serverless-members-api-sample`, `aws-serverless-loans-api-sample`, `aws-serverless-fines-worker-sample` |
| **DryDock Sandbox** | `2026-021` ([Open DryDock Console](https://drydock-deploy-platform-421581751516.us-central1.run.app)) |
| **E2E Test Suite** | `e2e-tests/2026-021/2026-021.e2e.test.ts` |
| **Executed At** | 2026-12-27T01:20:41.283Z |
| **E2E Result** | **4 Passed / 0 Failed** (407ms) |

## End-to-End Integration Test Cases
| Test Case | Status | Duration |
|---|---|---|
| E2E-01: verifies live DryDock sandbox is ACTIVE with all impacted services overlaid | **PASS** | 86ms |
| E2E-02: verifies W3C baggage routing table and Istio VirtualService isolation for HTTP APIs | **PASS** | 28ms |
| E2E-03: verifies AWS SNS->SQS Subscription Filter Policies guarantee zero baseline queue draining | **PASS** | 16ms |
| E2E-04: verifies tiered data isolation plan and shift-left banking guardrails passed | **PASS** | 19ms |

## Per-Component Test Suites & Checked-In Results
| Repository | Passed / Failed | Component Test File | Checked-In Test Results |
|---|---|---|---|
| `aws-serverless-books-api-sample` | **4 / 0** | [`src/books/create/tests/2026-021.component.test.ts`](https://github.com/ajanardhanan/aws-serverless-books-api-sample/blob/epic%2F2026-021-aws-serverless-books-api-sample/src/books/create/tests/2026-021.component.test.ts) | [`test-results/2026-021/component-test-results.md`](https://github.com/ajanardhanan/aws-serverless-books-api-sample/blob/epic%2F2026-021-aws-serverless-books-api-sample/test-results/2026-021/component-test-results.md) |
| `aws-serverless-members-api-sample` | **0 / 1** | [`tests/component/2026-021.component.test.ts`](https://github.com/ajanardhanan/aws-serverless-members-api-sample/blob/epic%2F2026-021-aws-serverless-members-api-sample/tests/component/2026-021.component.test.ts) | [`test-results/2026-021/component-test-results.md`](https://github.com/ajanardhanan/aws-serverless-members-api-sample/blob/epic%2F2026-021-aws-serverless-members-api-sample/test-results/2026-021/component-test-results.md) |
| `aws-serverless-loans-api-sample` | **0 / 1** | [`tests/component/2026-021.component.test.ts`](https://github.com/ajanardhanan/aws-serverless-loans-api-sample/blob/epic%2F2026-021-aws-serverless-loans-api-sample/tests/component/2026-021.component.test.ts) | [`test-results/2026-021/component-test-results.md`](https://github.com/ajanardhanan/aws-serverless-loans-api-sample/blob/epic%2F2026-021-aws-serverless-loans-api-sample/test-results/2026-021/component-test-results.md) |
| `aws-serverless-fines-worker-sample` | **0 / 1** | [`tests/component/2026-021.component.test.ts`](https://github.com/ajanardhanan/aws-serverless-fines-worker-sample/blob/epic%2F2026-021-aws-serverless-fines-worker-sample/tests/component/2026-021.component.test.ts) | [`test-results/2026-021/component-test-results.md`](https://github.com/ajanardhanan/aws-serverless-fines-worker-sample/blob/epic%2F2026-021-aws-serverless-fines-worker-sample/test-results/2026-021/component-test-results.md) |

## Raw E2E `node --test` Output
```text
▶ 2026-021 — End-to-End Cross-Repo Integration & DryDock Isolation Suite
  ✔ E2E-01: verifies live DryDock sandbox is ACTIVE with all impacted services overlaid (86.376774ms)
  ✔ E2E-02: verifies W3C baggage routing table and Istio VirtualService isolation for HTTP APIs (27.855392ms)
  ✔ E2E-03: verifies AWS SNS->SQS Subscription Filter Policies guarantee zero baseline queue draining (15.768854ms)
  ✔ E2E-04: verifies tiered data isolation plan and shift-left banking guardrails passed (18.666093ms)
✔ 2026-021 — End-to-End Cross-Repo Integration & DryDock Isolation Suite (150.471013ms)
ℹ tests 4
ℹ suites 1
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 350.539796
```