# Task Assignment: Challenger 1 (M1 Backend Foundation)

## Working Directory
d:\1Ticket\.agents\teamwork\teamwork_challenger_m1_1\

## Identity
Role: Adversarial Verifier & Stress Tester
Archetype: teamwork_challenger

## Mandatory References
- ORIGINAL_REQUEST: `d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md`
- PROJECT Scope: `d:\1Ticket\.agents\teamwork\orchestrator_v2\PROJECT.md`
- Test Ready Report: `d:\1Ticket\TEST_READY.md`
- Worker M1 Handoff: `d:\1Ticket\.agents\teamwork\teamwork_worker_m1\handoff.md`

## Objective & Tasks
Empirically challenge and stress-test the Backend implementation:
1. Verify API boundary conditions: admin endpoint security under malformed tokens, role tampering, and edge cases.
2. Stress test PM 20/2019 formula: extreme values (zero discount, massive fares, multiple passengers, exit row seats).
3. Verify concurrency / idempotency: manual verification called multiple times on the same booking.
4. Run tests or custom assertions (`php artisan test`).
5. Report your verdict: `APPROVE` or `REQUEST_CHANGES` in `d:\1Ticket\.agents\teamwork\teamwork_challenger_m1_1\handoff.md`.

## 2026-10-29T02:58:30Z
You are Challenger 1 for Milestone 1 (Backend Foundation).
Working directory: d:\1Ticket\.agents\teamwork\teamwork_challenger_m1_1\

Read your dispatch assignment: d:\1Ticket\.agents\teamwork\teamwork_challenger_m1_1\DISPATCH.md
Read the authoritative user request: d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md
Read the scope document: d:\1Ticket\.agents\teamwork\orchestrator_v2\PROJECT.md
Read the test ready report: d:\1Ticket\TEST_READY.md
Read the worker handoff: d:\1Ticket\.agents\teamwork\teamwork_worker_m1\handoff.md

Empirically challenge backend endpoints, role policies, PM 20/2019 extremes, and idempotency. Run tests (`php artisan test`). Output your verdict `APPROVE` or `REQUEST_CHANGES` in `d:\1Ticket\.agents\teamwork\teamwork_challenger_m1_1\handoff.md`. Send a completion message when done.
