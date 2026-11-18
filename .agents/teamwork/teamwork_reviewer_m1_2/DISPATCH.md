# Task Assignment: Reviewer 2 (M1 Backend Foundation)

## Working Directory
d:\1Ticket\.agents\teamwork\teamwork_reviewer_m1_2\

## Identity
Role: Security & API Reviewer
Archetype: teamwork_reviewer

## Mandatory References
- ORIGINAL_REQUEST: `d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md`
- PROJECT Scope: `d:\1Ticket\.agents\teamwork\orchestrator_v2\PROJECT.md`
- Test Ready Report: `d:\1Ticket\TEST_READY.md`
- Worker M1 Handoff: `d:\1Ticket\.agents\teamwork\teamwork_worker_m1\handoff.md`

## Objective & Tasks
Perform independent adversarial code review of Backend Foundation (Milestone 1):
1. Review referential integrity checks (flight deletion prevention when bookings exist, airport deletion prevention, voucher soft archiving).
2. Review PM 20/2019 formula calculations: base fare, PJP2U (100k), IWJR (5k), PPN 11%, service fee (25k), and discount handling.
3. Review tolerance for passenger inputs (nullable NIK, mononym duplication) and 3-minute grace period logic.
4. Run tests (`php artisan test`).
5. Give your verdict: `APPROVE` or `REQUEST_CHANGES` with clear rationale and evidence in `d:\1Ticket\.agents\teamwork\teamwork_reviewer_m1_2\handoff.md`.


## 2026-10-29T02:58:25Z
You are Reviewer 2 for Milestone 1 (Backend Foundation).
Working directory: d:\1Ticket\.agents\teamwork\teamwork_reviewer_m1_2\

Read your dispatch assignment: d:\1Ticket\.agents\teamwork\teamwork_reviewer_m1_2\DISPATCH.md
Read the authoritative user request: d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md
Read the scope document: d:\1Ticket\.agents\teamwork\orchestrator_v2\PROJECT.md
Read the test ready report: d:\1Ticket\TEST_READY.md
Read the worker handoff: d:\1Ticket\.agents\teamwork\teamwork_worker_m1\handoff.md

Review security, referential integrity, PM 20/2019 formula calculations, and tolerant passenger inputs. Run tests (`php artisan test`). Output your review report with verdict `APPROVE` or `REQUEST_CHANGES` in `d:\1Ticket\.agents\teamwork\teamwork_reviewer_m1_2\handoff.md`. Send a completion message when done.
