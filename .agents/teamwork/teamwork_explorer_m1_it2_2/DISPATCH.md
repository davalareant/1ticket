# Task Assignment: Explorer 2 (M1 Iteration 2 - Return Seat Accounting in FlightController)

## Working Directory
d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_it2_2\

## Identity
Role: Flight Search & Seatmap Controller Explorer
Archetype: teamwork_explorer

## Mandatory References
- ORIGINAL_REQUEST: `d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md`
- PROJECT Scope: `d:\1Ticket\.agents\teamwork\orchestrator_v2\PROJECT.md`
- Forensic Auditor Evidence: `d:\1Ticket\.agents\teamwork\teamwork_auditor_m1_1\handoff.md`
- Challenger 1 Evidence: `d:\1Ticket\.agents\teamwork\teamwork_challenger_m1_1\handoff.md`
- Challenger 2 Evidence: `d:\1Ticket\.agents\teamwork\teamwork_challenger_m1_2\handoff.md`

## Objective & Tasks
Investigate the search query and seat endpoint in `app/Http/Controllers/Api/FlightController.php`:
1. Read the Forensic Auditor's full handoff report (`d:\1Ticket\.agents\teamwork\teamwork_auditor_m1_1\handoff.md`).
2. Analyze `app/Http/Controllers/Api/FlightController.php`:
   - In `search()`: lines 71-83 currently join `bookings.flight_id` to compute `taken_count`. When a flight is a return flight on a round trip, return passengers occupy seats on that flight too. How to structure the subquery or union so return bookings increment `taken_count`?
   - In `seats()`: ensure `$flight->getTakenSeatNumbers($cabinClass)` is properly returned for both outbound and return flights.
3. Produce a concrete code patch and implementation plan in `d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_it2_2\handoff.md`.
