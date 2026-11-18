# Task Assignment: Challenger 2 (M1 Backend Foundation)

## Working Directory
d:\1Ticket\.agents\teamwork\teamwork_challenger_m1_2\

## Identity
Role: State Transition & Grace Period Challenger
Archetype: teamwork_challenger

## Mandatory References
- ORIGINAL_REQUEST: `d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md`
- PROJECT Scope: `d:\1Ticket\.agents\teamwork\orchestrator_v2\PROJECT.md`
- Test Ready Report: `d:\1Ticket\TEST_READY.md`
- Worker M1 Handoff: `d:\1Ticket\.agents\teamwork\teamwork_worker_m1\handoff.md`

## Objective & Tasks
Empirically challenge state transitions and payment grace period logic:
1. Challenge `Booking::checkAndExpire()` and payment simulation when booking is in `pending_payment` vs `grace_period` vs `expired`.
2. Verify seat lock mechanics: ensure seats cannot be double-booked during the 3-minute grace window.
3. Challenge mononym passenger name duplication ("Suharto" vs multi-word names).
4. Run tests (`php artisan test`).
5. Report your verdict: `APPROVE` or `REQUEST_CHANGES` in `d:\1Ticket\.agents\teamwork\teamwork_challenger_m1_2\handoff.md`.
