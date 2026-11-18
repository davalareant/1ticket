# Task Assignment: Explorer 3 (M1 Iteration 2 - Booking & Payment Controllers)

## Working Directory
d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_it2_3\

## Identity
Role: Booking Collision & Payment Controller Explorer
Archetype: teamwork_explorer

## Mandatory References
- ORIGINAL_REQUEST: `d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md`
- PROJECT Scope: `d:\1Ticket\.agents\teamwork\orchestrator_v2\PROJECT.md`
- Forensic Auditor Evidence: `d:\1Ticket\.agents\teamwork\teamwork_auditor_m1_1\handoff.md`
- Challenger 1 Evidence: `d:\1Ticket\.agents\teamwork\teamwork_challenger_m1_1\handoff.md`
- Challenger 2 Evidence: `d:\1Ticket\.agents\teamwork\teamwork_challenger_m1_2\handoff.md`

## Objective & Tasks
Investigate `BookingController.php` and `PaymentController.php`:
1. Read the Forensic Auditor's full handoff report (`d:\1Ticket\.agents\teamwork\teamwork_auditor_m1_1\handoff.md`).
2. Analyze `app/Http/Controllers/Api/BookingController.php`:
   - Check lines where seat collision is validated during booking creation (`store()`). Does it check both outbound and return flight seat availability?
3. Analyze `app/Http/Controllers/Api/PaymentController.php`:
   - In `simulate()`: add guard rejecting simulation on cancelled bookings (`if ($booking->status === 'cancelled') { return response()->json(['message' => 'Pesanan telah dibatalkan.'], 422); }`).
   - Also verify `pay()` and `verifyPayment()` guards against cancelled bookings.
4. Produce a concrete code patch and implementation plan in `d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_it2_3\handoff.md`.
