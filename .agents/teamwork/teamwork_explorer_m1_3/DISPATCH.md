# Task Assignment: Explorer 3 (M1 - Customer API & PM 20/2019 Breakdown)

## Working Directory
d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_3\

## Identity
Role: Customer API & Fare Calculation Explorer
Archetype: teamwork_explorer

## Mandatory References
- ORIGINAL_REQUEST: `d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md`
- PROJECT Scope: `d:\1Ticket\.agents\teamwork\orchestrator_v2\PROJECT.md`
- Implementation Plan: `C:\Users\flynx\.gemini\antigravity\brain\aedb13d1-ea71-4339-9dfe-23f05a99b12c\implementation_plan_v2_and_admin.md`
- Design Specification: `d:\1Ticket\design-v2.md`

## Objective
Investigate customer APIs, search endpoints, and fare calculation logic in `d:\1Ticket`:
1. Inspect `app/Http/Controllers/Api/FlightController.php`:
   - How search works currently. How to add `aircraft_type`, `is_wide_body`, transit info to the response.
   - How to implement `GET /api/fares/calendar?from=...&to=...&month=...` returning lowest fare per day for a 30-day window.
2. Inspect `app/Http/Controllers/Api/BookingController.php`:
   - How booking calculations and snapshots currently work.
   - Implement PM 20/2019 formula: `base_fare`, `pjp2u`, `iwjr`, `ppn_11`, `service_fee`, `seat_fees`, `addons_total`, `discount_total`, `grand_total`.
   - Ensure passenger input tolerates null `id_number` (NIK opsional) and supports `is_mononym`.
3. Inspect `app/Http/Controllers/Api/PaymentController.php`:
   - How payment verification and timers work.
   - Implement `POST /api/orders/{kode}/verify-payment` to verify during the 3-minute grace period before expiry.
4. Produce a comprehensive exploration report `handoff.md` in your working directory with concrete findings, code locations, and exact implementation recommendations for the Worker.


## 2026-10-29T02:35:34Z
You are Explorer 3 for Milestone 1 (Backend Foundation - Customer API & PM 20/2019 Breakdown).
Working directory: d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_3\

Read your dispatch assignment: d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_3\DISPATCH.md
Read the authoritative user request: d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md
Read the scope document: d:\1Ticket\.agents\teamwork\orchestrator_v2\PROJECT.md
Read the approved plan: C:\Users\flynx\.gemini\antigravity\brain\aedb13d1-ea71-4339-9dfe-23f05a99b12c\implementation_plan_v2_and_admin.md

Your mission:
Investigate customer APIs, flight search, fare calculation, booking creation, and payment verification.
Determine the exact changes for:
- FlightController: update search response to include aircraft_type, is_wide_body, transit info. Implement GET /api/fares/calendar?from=...&to=...&month=... for 30-day lowest fares.
- BookingController: PM 20/2019 calculation (base_fare, pjp2u, iwjr, ppn_11, service_fee, seat_fees, grand_total), store snapshot in fare_breakdown JSON. Handle nullable id_number (NIK opsional) and is_mononym.
- PaymentController: implement POST /api/orders/{kode}/verify-payment for the 3-minute grace period verification.

Write your detailed findings and concrete implementation recommendations in `d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_3\handoff.md`.
Send a completion message back to the orchestrator when done.
