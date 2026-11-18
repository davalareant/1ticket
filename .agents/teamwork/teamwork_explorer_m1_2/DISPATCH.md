# Task Assignment: Explorer 2 (M1 - Admin Auth, Middleware & Controllers)

## Working Directory
d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_2\

## Identity
Role: Admin Architecture & API Explorer
Archetype: teamwork_explorer

## Mandatory References
- ORIGINAL_REQUEST: `d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md`
- PROJECT Scope: `d:\1Ticket\.agents\teamwork\orchestrator_v2\PROJECT.md`
- Implementation Plan: `C:\Users\flynx\.gemini\antigravity\brain\aedb13d1-ea71-4339-9dfe-23f05a99b12c\implementation_plan_v2_and_admin.md`

## Objective
Investigate routing, middleware, authentication, and admin endpoints in `d:\1Ticket`:
1. Check `routes/api.php` and `bootstrap/app.php` (or wherever middleware is registered in Laravel 12).
2. Determine how `EnsureUserIsAdmin` middleware should be implemented and aliased or used in routes.
3. Design controller signatures and validation rules for:
   - `AdminFlightController` (`index`, `store`, `update`, `destroy` handling schedule, aircraft type, fares for economy & business).
   - `AdminBookingController` (`index`, `show`, `verifyManual` to mark booking as paid and generate e-ticket).
   - `AdminMasterController` (airports, airlines, vouchers CRUD).
4. Verify existing Sanctum auth flow in `AuthController.php` or `LoginController.php`. Does user login return role?
5. Produce a comprehensive exploration report `handoff.md` in your working directory with concrete findings, code locations, and exact implementation recommendations for the Worker.


## 2026-10-29T02:35:28Z
You are Explorer 2 for Milestone 1 (Backend Foundation - Admin Auth & Controllers).
Working directory: d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_2\

Read your dispatch assignment: d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_2\DISPATCH.md
Read the authoritative user request: d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md
Read the scope document: d:\1Ticket\.agents\teamwork\orchestrator_v2\PROJECT.md
Read the approved plan: C:\Users\flynx\.gemini\antigravity\brain\aedb13d1-ea71-4339-9dfe-23f05a99b12c\implementation_plan_v2_and_admin.md

Your mission:
Investigate routes/api.php, bootstrap/app.php, Sanctum authentication, and admin endpoints.
Determine the exact changes for:
- EnsureUserIsAdmin middleware: rejecting non-admins with HTTP 403 Forbidden
- AdminFlightController: GET /api/admin/flights (pagination, filter), POST /api/admin/flights (flight + fares), PUT /api/admin/flights/{id}, DELETE /api/admin/flights/{id}
- AdminBookingController: GET /api/admin/bookings (filters, search), GET /api/admin/bookings/{kode}, POST /api/admin/bookings/{kode}/verify-manual
- AdminMasterController: CRUD for airports, airlines, vouchers
- User login response: ensure role is returned so frontend can detect admin status

Write your detailed findings and concrete implementation recommendations in `d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_2\handoff.md`.
Send a completion message back to the orchestrator when done.
