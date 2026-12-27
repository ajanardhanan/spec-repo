# End-to-End Integration Test Run Results — LIB-209

| Field | Value |
|---|---|
| **Epic** | `LIB-209` — Damaged-Item Incident Reporting, Replacement Fee Assessment & Book Retirement |
| **Impacted Repositories** | `aws-serverless-books-api-sample`, `aws-serverless-members-api-sample`, `aws-serverless-loans-api-sample`, `aws-serverless-notifications-worker-sample` |
| **DryDock Sandbox** | `lib-209` ([Open DryDock Console](https://drydock-deploy-platform-421581751516.us-central1.run.app)) |
| **E2E Test Suite** | `e2e-tests/lib-209/lib-209.e2e.test.ts` |
| **Executed At** | 2026-12-27T01:46:12.026Z |
| **E2E Result** | **4 Passed / 0 Failed** (722ms) |

## End-to-End Integration Test Cases
| Test Case | Status | Duration |
|---|---|---|
| E2E-01: verifies live DryDock sandbox is ACTIVE with all impacted services overlaid | **PASS** | 120ms |
| E2E-02: verifies W3C baggage routing table and Istio VirtualService isolation for HTTP APIs | **PASS** | 29ms |
| E2E-03: verifies AWS SNS->SQS Subscription Filter Policies guarantee zero baseline queue draining | **PASS** | 23ms |
| E2E-04: verifies tiered data isolation plan and shift-left banking guardrails passed | **PASS** | 20ms |

## Per-Component Test Suites & Checked-In Results
| Repository | Passed / Failed | Component Test File | Checked-In Test Results |
|---|---|---|---|
| `aws-serverless-books-api-sample` | **4 / 0** | [`src/books/create/tests/lib-209.component.test.ts`](https://github.com/ajanardhanan/aws-serverless-books-api-sample/blob/epic%2Flib-209-aws-serverless-books-api-sample/src/books/create/tests/lib-209.component.test.ts) | [`test-results/lib-209/component-test-results.md`](https://github.com/ajanardhanan/aws-serverless-books-api-sample/blob/epic%2Flib-209-aws-serverless-books-api-sample/test-results/lib-209/component-test-results.md) |
| `aws-serverless-members-api-sample` | **0 / 1** | [`tests/component/lib-209.component.test.ts`](https://github.com/ajanardhanan/aws-serverless-members-api-sample/blob/epic%2Flib-209-aws-serverless-members-api-sample/tests/component/lib-209.component.test.ts) | [`test-results/lib-209/component-test-results.md`](https://github.com/ajanardhanan/aws-serverless-members-api-sample/blob/epic%2Flib-209-aws-serverless-members-api-sample/test-results/lib-209/component-test-results.md) |
| `aws-serverless-loans-api-sample` | **0 / 1** | [`tests/component/lib-209.component.test.ts`](https://github.com/ajanardhanan/aws-serverless-loans-api-sample/blob/epic%2Flib-209-aws-serverless-loans-api-sample/tests/component/lib-209.component.test.ts) | [`test-results/lib-209/component-test-results.md`](https://github.com/ajanardhanan/aws-serverless-loans-api-sample/blob/epic%2Flib-209-aws-serverless-loans-api-sample/test-results/lib-209/component-test-results.md) |
| `aws-serverless-notifications-worker-sample` | **0 / 1** | [`tests/component/lib-209.component.test.ts`](https://github.com/ajanardhanan/aws-serverless-notifications-worker-sample/blob/epic%2Flib-209-aws-serverless-notifications-worker-sample/tests/component/lib-209.component.test.ts) | [`test-results/lib-209/component-test-results.md`](https://github.com/ajanardhanan/aws-serverless-notifications-worker-sample/blob/epic%2Flib-209-aws-serverless-notifications-worker-sample/test-results/lib-209/component-test-results.md) |

## Raw E2E `node --test` Output
```text
▶ LIB-209 — End-to-End Cross-Repo Integration & DryDock Isolation Suite
  ✔ E2E-01: verifies live DryDock sandbox is ACTIVE with all impacted services overlaid (120.16044ms)
  ✔ E2E-02: verifies W3C baggage routing table and Istio VirtualService isolation for HTTP APIs (28.862253ms)
  ✔ E2E-03: verifies AWS SNS->SQS Subscription Filter Policies guarantee zero baseline queue draining (23.380559ms)
  ✔ E2E-04: verifies tiered data isolation plan and shift-left banking guardrails passed (19.570659ms)
✔ LIB-209 — End-to-End Cross-Repo Integration & DryDock Isolation Suite (194.054204ms)
ℹ tests 4
ℹ suites 1
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 512.253389
```