# Cross-Repo Change RFC: Recall & Extension Orchestration

| Field | Value |
|-------|-------|
| RFC ID | `RFC-2023-001` |
| Status | Draft |
| Driving squad | Library Services |
| Author / DRI | AWS Kiro |
| Created | 2023-10-05 |
| Target contract version | `v2` (from `v1`) |
| Tier | Significant (cross-squad interface change) |

## 1. Summary

This RFC proposes changes to the `CollectionStatusChanged` event schema and the introduction of a new `recallExemptUntil` field in the member profile to support recall and extension orchestration across the Book Library Management platform.

## 2. The contract change

- **Contract name / ID:** `CollectionStatusChangedEvent`
- **Interface definition:** [link to event schema](https://github.com/ajanardhanan/spec-repo/blob/main/events/CollectionStatusChangedEvent.json)
- **Before (`v1`):**
  - Event schema without `recallExemptUntil` field.
- **After (`v2`):**
  - Event schema with `recallExemptUntil` field added.
- **Compatibility class:** backward-compatible additive

## Affected Parties

| Repository | Impact |
|------------|--------|
| aws-serverless-books-api-sample | Emit `CollectionStatusChanged` event with new schema. |
| aws-serverless-members-api-sample | Consume event to update member profile with `recallExemptUntil`. |
| aws-serverless-loans-api-sample | Consume event to adjust `dueAt` for recalled titles or extend due dates. |
| aws-serverless-fines-worker-sample | Consume event to apply quota & grace-period protection. |
| aws-serverless-notifications-worker-sample | Consume event to send recall notices or closure extension confirmations. |

## Expand->Migrate->Contract Rollout Plan

### Expand
1. Update `CollectionStatusChangedEvent` schema in `spec-repo`.
2. Implement changes in `aws-serverless-books-api-sample` to emit the updated event.

### Migrate
1. Update event consumers in `aws-serverless-members-api-sample`, `aws-serverless-loans-api-sample`, `aws-serverless-fines-worker-sample`, and `aws-serverless-notifications-worker-sample` to handle the new event schema.

### Contract
1. Freeze the new schema as `v2` and deprecate `v1`.

## EARS Requirements (R-ids)

- R-123: Implement `recallExemptUntil` in member profile.
- R-456: Adjust `dueAt` for recalled titles or extend due dates.
- R-789: Apply quota & grace-period protection.
- R-012: Send recall notices or closure extension confirmations.