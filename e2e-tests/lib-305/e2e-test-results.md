# End-to-End Integration Test Run Results — LIB-305

| Field | Value |
|---|---|
| **Epic** | `LIB-305` — Overdue Loan Late-Fee Notification & Member Suspension |
| **Impacted Repositories** | `aws-serverless-members-api-sample`, `aws-serverless-notifications-worker-sample` |
| **DryDock Sandbox** | `lib-305` ([Open DryDock Console](https://drydock-deploy-platform-421581751516.us-central1.run.app)) |
| **E2E Test Suite** | `e2e-tests/lib-305/lib-305.e2e.test.ts` |
| **Executed At** | 2026-12-26T17:01:28.434Z |
| **E2E Result** | **4 Passed / 0 Failed** (1073ms) |

## End-to-End Integration Test Cases
| Test Case | Status | Duration |
|---|---|---|
| E2E-01: verifies live DryDock sandbox is ACTIVE with all impacted services overlaid | **PASS** | 289ms |
| E2E-02: verifies W3C baggage routing table and Istio VirtualService isolation for HTTP APIs | **PASS** | 48ms |
| E2E-03: verifies AWS SNS->SQS Subscription Filter Policies guarantee zero baseline queue draining | **PASS** | 23ms |
| E2E-04: verifies tiered data isolation plan and shift-left banking guardrails passed | **PASS** | 37ms |

## Per-Component Test Suites & Checked-In Results
| Repository | Passed / Failed | Component Test File | Checked-In Test Results |
|---|---|---|---|
| `aws-serverless-members-api-sample` | **5 / 0** | [`tests/component/lib-305.component.test.ts`](https://github.com/ajanardhanan/aws-serverless-members-api-sample/blob/epic%2Flib-305-aws-serverless-members-api-sample/tests/component/lib-305.component.test.ts) | [`test-results/lib-305/component-test-results.md`](https://github.com/ajanardhanan/aws-serverless-members-api-sample/blob/epic%2Flib-305-aws-serverless-members-api-sample/test-results/lib-305/component-test-results.md) |
| `aws-serverless-notifications-worker-sample` | **5 / 0** | [`tests/component/lib-305.component.test.ts`](https://github.com/ajanardhanan/aws-serverless-notifications-worker-sample/blob/epic%2Flib-305-aws-serverless-notifications-worker-sample/tests/component/lib-305.component.test.ts) | [`test-results/lib-305/component-test-results.md`](https://github.com/ajanardhanan/aws-serverless-notifications-worker-sample/blob/epic%2Flib-305-aws-serverless-notifications-worker-sample/test-results/lib-305/component-test-results.md) |

## Raw E2E `node --test` Output
```text
▶ LIB-305 — End-to-End Cross-Repo Integration & DryDock Isolation Suite
  ✔ E2E-01: verifies live DryDock sandbox is ACTIVE with all impacted services overlaid (288.710867ms)
  ✔ E2E-02: verifies W3C baggage routing table and Istio VirtualService isolation for HTTP APIs (48.088912ms)
  ✔ E2E-03: verifies AWS SNS->SQS Subscription Filter Policies guarantee zero baseline queue draining (23.262997ms)
  ✔ E2E-04: verifies tiered data isolation plan and shift-left banking guardrails passed (37.046026ms)
✔ LIB-305 — End-to-End Cross-Repo Integration & DryDock Isolation Suite (399.63487ms)
ℹ tests 4
ℹ suites 1
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 955.161985
```