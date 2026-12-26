# Cross-Repo Change RFC: Overdue Loan Late-Fee Notification & Member Suspension

| Field | Value |
|-------|-------|
| RFC ID | `RFC-2024-001` |
| Status | Draft |
| Driving squad | Library Management |
| Author / DRI | AWS Kiro |
| Created | 2024-07-01 |
| Target contract version | `v2` (from `v1`) |
| Tier | Significant |

## 1. Summary

This RFC proposes a change to automatically suspend borrowing eligibility when overdue late-fee balance exceeds a threshold and dispatch overdue suspension alerts to members via notification worker.

## 2. The contract change

- **Contract name / ID:** `MemberSuspensionEvent`
- **Interface definition:** [link to OpenAPI / schema registry entry / schema file]
- **Before (`v1`):** No suspension or notification for overdue late fees.
- **After (`v2`):** Introduce `MemberSuspensionEvent` to trigger suspension and notification.
- **Compatibility class:** breaking (requires changes in dependent services)

## Affected Parties

| Party | Impact |
|-------|--------|
| Members API | Needs to handle suspension logic |
| Loans API | Must check member status before loan creation |
| Fines Worker | Generates `MemberSuspensionEvent` |
| Notifications Worker | Consumes `MemberSuspensionEvent` to send alerts |

## Expand->Migrate->Contract Rollout Plan

1. **Expand:**
   - Update `aws-serverless-fines-worker-sample` to generate `MemberSuspensionEvent`.
   - Update `aws-serverless-notifications-worker-sample` to consume `MemberSuspensionEvent`.
2. **Migrate:**
   - Deploy updated Fines Worker and Notifications Worker.
   - Update `aws-serverless-members-api-sample` to handle suspension logic.
   - Update `aws-serverless-loans-api-sample` to check member status.
3. **Contract:**
   - Release new contract version `v2`.
   - Ensure all services are updated to the new contract.

## EARS Requirements (R-ids)

- R-001: Implement suspension logic in Members API.
- R-002: Check member status in Loans API before loan creation.
- R-003: Generate `MemberSuspensionEvent` in Fines Worker.
- R-004: Consume `MemberSuspensionEvent` in Notifications Worker to send alerts.