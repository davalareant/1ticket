# Task Assignment: Explorer 1 (M1 Iteration 2 - Return Seat Locking in Flight Model)

## Working Directory
d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_it2_1\

## Identity
Role: Seat Inventory & Flight Model Explorer
Archetype: teamwork_explorer

## Mandatory References
- ORIGINAL_REQUEST: `d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md`
- PROJECT Scope: `d:\1Ticket\.agents\teamwork\orchestrator_v2\PROJECT.md`
- Forensic Auditor Evidence: `d:\1Ticket\.agents\teamwork\teamwork_auditor_m1_1\handoff.md`
- Reviewer 1 Evidence: `d:\1Ticket\.agents\teamwork\teamwork_reviewer_m1_1\handoff.md`
- Challenger 1 Evidence: `d:\1Ticket\.agents\teamwork\teamwork_challenger_m1_1\handoff.md`
- Challenger 2 Evidence: `d:\1Ticket\.agents\teamwork\teamwork_challenger_m1_2\handoff.md`
- Failing Tests: `d:\1Ticket\tests\Feature\ChallengerVerificationTest.php` and `d:\1Ticket\tests\Feature\ChallengerM1StressTest.php`

## Objective & Tasks
Investigate the root cause and formulate the exact remediation strategy for Return Flight Seat Accounting in `app/Models/Flight.php`:
1. Read the Forensic Auditor's full handoff report (`d:\1Ticket\.agents\teamwork\teamwork_auditor_m1_1\handoff.md`).
2. Analyze `app/Models/Flight.php`:
   - `getSeatsTakenCount(string $cabinClass)`: How to query both outbound bookings (`flight_id = $this->id`, `cabin_class = $cabinClass`) and return bookings (`return_flight_id = $this->id`, `return_cabin_class = $cabinClass` or fallback to `cabin_class`).
   - `getTakenSeatNumbers(string $cabinClass)`: How to combine `seat_number` from outbound bookings with `return_seat_number` from return bookings (`return_flight_id = $this->id`).
3. Produce a concrete code patch and implementation plan in `d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_it2_1\handoff.md`.


## 2026-10-29T03:07:38Z
You are Explorer 1 for Milestone 1 Iteration 2 (Return Seat Locking in Flight Model).
Working directory: d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_it2_1\

Read your dispatch assignment: d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_it2_1\DISPATCH.md
Read the authoritative user request: d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md
Read the scope document: d:\1Ticket\.agents\teamwork\orchestrator_v2\PROJECT.md
MANDATORY: Read the full Forensic Auditor report: d:\1Ticket\.agents\teamwork\teamwork_auditor_m1_1\handoff.md
Read Challenger 1 & 2 reports: d:\1Ticket\.agents\teamwork\teamwork_challenger_m1_1\handoff.md and d:\1Ticket\.agents\teamwork\teamwork_challenger_m1_2\handoff.md

Your task:
Analyze `app/Models/Flight.php` (`getTakenSeatNumbers` and `getSeatsTakenCount`) to formulate the fix strategy so that seats on return flights are properly counted and locked against double-booking.
Write your recommendations in `d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_it2_1\handoff.md` and send a message when done.
