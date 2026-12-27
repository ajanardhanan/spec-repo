// End-to-End Integration Test Suite for LIB-209: Damaged-Item Incident Reporting, Replacement Fee Assessment & Book Retirement
// Covers cross-repo contract propagation across: aws-serverless-books-api-sample, aws-serverless-members-api-sample, aws-serverless-loans-api-sample, aws-serverless-notifications-worker-sample
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const DRYDOCK_URL = process.env.DRYDOCK_URL || 'https://drydock-deploy-platform-421581751516.us-central1.run.app';
const SANDBOX_ID = 'lib-209';
const EXPECTED_REPOS = ["aws-serverless-books-api-sample","aws-serverless-members-api-sample","aws-serverless-loans-api-sample","aws-serverless-notifications-worker-sample"];

describe('LIB-209 — End-to-End Cross-Repo Integration & DryDock Isolation Suite', () => {
  it('E2E-01: verifies live DryDock sandbox is ACTIVE with all impacted services overlaid', async () => {
    const res = await fetch(`${DRYDOCK_URL}/api/v1/sandboxes/${encodeURIComponent(SANDBOX_ID)}`);
    assert.equal(res.status, 200, 'Expected DryDock sandbox to exist and respond 200');
    const json = await res.json();
    assert.equal(json.sandbox.sandboxId, SANDBOX_ID);
    assert.equal(json.sandbox.status, 'ACTIVE');
    assert.equal(json.sandbox.baggageHeader, `sandbox-id=${SANDBOX_ID}`);
    const overlaid = new Set((json.sandbox.overlays || []).map((o) => o.serviceName));
    for (const repo of EXPECTED_REPOS) {
      assert.equal(overlaid.has(repo), true, `Expected ${repo} to be overlaid in sandbox ${SANDBOX_ID}`);
    }
  });

  it('E2E-02: verifies W3C baggage routing table and Istio VirtualService isolation for HTTP APIs', async () => {
    const res = await fetch(`${DRYDOCK_URL}/api/v1/sandboxes/${encodeURIComponent(SANDBOX_ID)}`);
    const { sandbox } = await res.json();
    const routedServices = Object.keys(sandbox.routingTable || {});
    if (routedServices.length > 0) {
      assert.match(sandbox.istioYaml || '', new RegExp(`sandbox-id=${SANDBOX_ID}`), 'Istio VirtualService must match baggage sandbox-id');
      for (const svc of routedServices) {
        assert.match(sandbox.routingTable[svc], new RegExp(SANDBOX_ID), `Overlay target URL for ${svc} must target sandbox ${SANDBOX_ID}`);
      }
    }
  });

  it('E2E-03: verifies AWS SNS->SQS Subscription Filter Policies guarantee zero baseline queue draining', async () => {
    const res = await fetch(`${DRYDOCK_URL}/api/v1/sandboxes/${encodeURIComponent(SANDBOX_ID)}`);
    const { sandbox } = await res.json();
    for (const filter of sandbox.snsFilters || []) {
      const ephPolicy = JSON.stringify(filter.ephemeralFilterPolicy || {});
      const basePolicy = JSON.stringify(filter.baselineFilterPolicy || {});
      assert.match(ephPolicy, new RegExp(SANDBOX_ID), `Ephemeral SNS filter for ${filter.workerService} must select ${SANDBOX_ID}`);
      assert.match(basePolicy, /"exists":false/, `Baseline SNS filter for ${filter.workerService} must drop tagged sandbox events`);
    }
  });

  it('E2E-04: verifies tiered data isolation plan and shift-left banking guardrails passed', async () => {
    const res = await fetch(`${DRYDOCK_URL}/api/v1/sandboxes/${encodeURIComponent(SANDBOX_ID)}`);
    const { sandbox } = await res.json();
    assert.equal(sandbox.guardrails.passed, true, 'All DryDock shift-left guardrails must pass');
    assert.ok(Array.isArray(sandbox.dataIsolationPlan) && sandbox.dataIsolationPlan.length > 0, 'Expected >= 1 isolated data target');
  });
});
