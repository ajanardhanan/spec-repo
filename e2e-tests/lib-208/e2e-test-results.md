# End-to-End Integration Test Run Results — LIB-208

| Field | Value |
|---|---|
| **Epic** | `LIB-208` — Recall & Extension Orchestration |
| **Impacted Repositories** | `aws-serverless-members-api-sample`, `aws-serverless-loans-api-sample`, `aws-serverless-fines-worker-sample`, `aws-serverless-notifications-worker-sample` |
| **DryDock Sandbox** | `lib-208` ([Open DryDock Console](https://drydock-deploy-platform-421581751516.us-central1.run.app)) |
| **E2E Test Suite** | `e2e-tests/lib-208/lib-208.e2e.test.ts` |
| **Executed At** | 2026-12-27T01:41:03.470Z |
| **E2E Result** | **4 Passed / 0 Failed** (745ms) |

## End-to-End Integration Test Cases
| Test Case | Status | Duration |
|---|---|---|
| E2E-01: verifies live DryDock sandbox is ACTIVE with all impacted services overlaid | **PASS** | 198ms |
| E2E-02: verifies W3C baggage routing table and Istio VirtualService isolation for HTTP APIs | **PASS** | 45ms |
| E2E-03: verifies AWS SNS->SQS Subscription Filter Policies guarantee zero baseline queue draining | **PASS** | 22ms |
| E2E-04: verifies tiered data isolation plan and shift-left banking guardrails passed | **PASS** | 19ms |

## Per-Component Test Suites & Checked-In Results
| Repository | Passed / Failed | Component Test File | Checked-In Test Results |
|---|---|---|---|
| `aws-serverless-members-api-sample` | **0 / 1** | [`tests/component/lib-208.component.test.ts`](https://github.com/ajanardhanan/aws-serverless-members-api-sample/blob/epic%2Flib-208-aws-serverless-members-api-sample/tests/component/lib-208.component.test.ts) | [`test-results/lib-208/component-test-results.md`](https://github.com/ajanardhanan/aws-serverless-members-api-sample/blob/epic%2Flib-208-aws-serverless-members-api-sample/test-results/lib-208/component-test-results.md) |
| `aws-serverless-loans-api-sample` | **0 / 1** | [`tests/component/lib-208.component.test.ts`](https://github.com/ajanardhanan/aws-serverless-loans-api-sample/blob/epic%2Flib-208-aws-serverless-loans-api-sample/tests/component/lib-208.component.test.ts) | [`test-results/lib-208/component-test-results.md`](https://github.com/ajanardhanan/aws-serverless-loans-api-sample/blob/epic%2Flib-208-aws-serverless-loans-api-sample/test-results/lib-208/component-test-results.md) |
| `aws-serverless-fines-worker-sample` | **0 / 1** | [`tests/component/lib-208.component.test.ts`](https://github.com/ajanardhanan/aws-serverless-fines-worker-sample/blob/epic%2Flib-208-aws-serverless-fines-worker-sample/tests/component/lib-208.component.test.ts) | [`test-results/lib-208/component-test-results.md`](https://github.com/ajanardhanan/aws-serverless-fines-worker-sample/blob/epic%2Flib-208-aws-serverless-fines-worker-sample/test-results/lib-208/component-test-results.md) |
| `aws-serverless-notifications-worker-sample` | **0 / 1** | [`tests/component/lib-208.component.test.ts`](https://github.com/ajanardhanan/aws-serverless-notifications-worker-sample/blob/epic%2Flib-208-aws-serverless-notifications-worker-sample/tests/component/lib-208.component.test.ts) | [`test-results/lib-208/component-test-results.md`](https://github.com/ajanardhanan/aws-serverless-notifications-worker-sample/blob/epic%2Flib-208-aws-serverless-notifications-worker-sample/test-results/lib-208/component-test-results.md) |

## Raw E2E `node --test` Output
```text
▶ LIB-208 — End-to-End Cross-Repo Integration & DryDock Isolation Suite
  ✔ E2E-01: verifies live DryDock sandbox is ACTIVE with all impacted services overlaid (197.596386ms)
  ✔ E2E-02: verifies W3C baggage routing table and Istio VirtualService isolation for HTTP APIs (45.152479ms)
  ✔ E2E-03: verifies AWS SNS->SQS Subscription Filter Policies guarantee zero baseline queue draining (21.609192ms)
  ✔ E2E-04: verifies tiered data isolation plan and shift-left banking guardrails passed (18.574608ms)
✔ LIB-208 — End-to-End Cross-Repo Integration & DryDock Isolation Suite (285.719955ms)
ℹ tests 4
ℹ suites 1
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 621.796176
```