# Exploration Report: Backend Database Schema, Migrations, Models, and Seeders (M1)

**Working Directory**: `d:\1Ticket\.agents\teamwork\teamwork_explorer_m1_1\`  
**Target Milestone**: Milestone 1 (Backend Foundation)  
**Author**: Explorer 1 (teamwork_explorer)  
**Date**: 2026-10-29  

---

## 1. Observation

### 1.1 Existing Migrations & Schema State
- File inspection of `database/migrations/`:
  - `0001_01_01_000000_create_users_table.php`: Created `users` with `id`, `name`, `email`, `phone`, `password`, `timestamps`.
  - `2026_10_16_040003_create_flights_table.php`: Created `flights` with `airline_id`, `flight_number` (10), `origin_airport_id`, `destination_airport_id`, `departure_at`, `arrival_at`, `timestamps`. Currently lacks `aircraft_type`, `is_wide_body`, `transit_airport_id`, `transit_duration_minutes`, and `status`.
  - `2026_10_16_040004_create_flight_fares_table.php`: Created `flight_fares` with `flight_id`, `cabin_class` (`enum('economy', 'business')`), `price` (integer), `seats_total` (smallInteger). Currently lacks `seat_fee_standard` and `seat_fee_premium`.
  - `2026_10_16_040005_create_bookings_table.php`: Created `bookings` with `status` as `enum('pending_payment', 'paid', 'expired', 'cancelled')`. Currently lacks `fare_breakdown` (JSON) and does not contain `'grace_period'` in the enum values.
  - `2026_10_16_040006_create_booking_passengers_table.php`: Line 16 defines `$table->string('id_number', 20);` as `NOT NULL`. Currently lacks `is_mononym` and `seat_fee`.
  - `2026_10_16_065229_add_role_to_users_table.php`: Added `$table->string('role', 20)->default('customer')->after('phone');` to `users`. Verified via Tinker that `users` table already has column `role` with default `customer`.
  - `php artisan migrate:status` showed 15 migrations currently executed in MySQL database `satu_tiket`.

### 1.2 Multi-Database Driver Constraint (MySQL vs. SQLite)
- `phpunit.xml` lines 26–27:
  ```xml
  <env name="DB_CONNECTION" value="sqlite"/>
  <env name="DB_DATABASE" value=":memory:"/>
  ```
  - Production/local `.env` uses `DB_CONNECTION=mysql` (`satu_tiket`).
  - Automated tests (`php artisan test`) run against in-memory SQLite (`:memory:`).
  - Executing `ALTER TABLE bookings MODIFY COLUMN status ENUM(...)` in SQLite results in a syntax error because SQLite does not support `MODIFY COLUMN` or `ENUM` types.
  - SQLite requires standard Blueprint column modification or dialect branching (`DB::getDriverName() === 'mysql'`).

### 1.3 Eloquent Models
- `app/Models/Flight.php`:
  - Line 12 `$fillable`: currently only contains `airline_id`, `flight_number`, `origin_airport_id`, `destination_airport_id`, `departure_at`, `arrival_at`.
  - Line 21 `$casts`: only casts `departure_at` and `arrival_at` to `datetime`.
  - Lines 51–82: `getSeatsTakenCount()` and `getTakenSeatNumbers()` filter:
    ```php
    $q->where('status', 'paid')
      ->orWhere(function ($sub) {
          $sub->where('status', 'pending_payment')
              ->where('expires_at', '>', now());
      });
    ```
    If status transitions to `'grace_period'`, these queries would prematurely release held seats unless updated to include `grace_period`.
- `app/Models/FlightFare.php`:
  - Line 12 `$fillable`: only `flight_id`, `cabin_class`, `price`, `seats_total`.
  - Lacks `$casts` for integer casting of fees.
- `app/Models/BookingPassenger.php`:
  - Line 12 `$fillable`: lacks `is_mononym` and `seat_fee`.
  - Lacks `$casts` for `is_mononym` (boolean) and `seat_fee` (integer).
- `app/Models/Booking.php`:
  - Line 12 `$fillable`: lacks `fare_breakdown`.
  - Line 40 `$casts`: lacks `'fare_breakdown' => 'array'`.
- `app/Models/User.php`:
  - Line 14: `#[Fillable(['name', 'email', 'phone', 'role', 'password'])]` already includes `role`.
  - Lacks an `isAdmin()` helper method.

### 1.4 Seeders
- `database/seeders/DemoUserSeeder.php`: Line 13 uses `User::updateOrCreate(['email' => 'demo@1tiket.test'], [...])`.
- `database/seeders/DatabaseSeeder.php`: Line 18 calls `AirportSeeder`, `AirlineSeeder`, `PaymentMethodSeeder`, `FlightSeeder`, `DemoUserSeeder`. Does not yet invoke `AdminUserSeeder` or `VoucherSeeder`.
- Existing `users` table currently has `demo@1tiket.test` (customer) and `admin@1tiket.com` (admin). The specification demands default admin `admin@1tiket.test` with password `password`.

### 1.5 Documentation Files
- `schema_1tiket.dbml`:
  - Lines 24–29: `Enum booking_status` only has `pending_payment`, `paid`, `expired`, `cancelled`.
  - Line 48: `Table users` note states: `"Satu-satunya jenis pengguna (tidak ada admin)."`, missing `role` and `points_balance`.
  - Line 85: `Table flights` missing `aircraft_type`, `is_wide_body`, `transit_airport_id`, `transit_duration_minutes`, `status`.
  - Line 104: `Table flight_fares` missing `seat_fee_standard`, `seat_fee_premium`.
  - Line 149: `Table booking_passengers` specifies `id_number varchar(20) [not null]`, missing `is_mononym`, `seat_fee`.
  - Line 122: `Table bookings` missing `fare_breakdown`, `trip_type`, `return_flight_id`, etc.
- `DB_SCHEMA_1Tiket.md`:
  - Line 158 explicitly states: *"Yang sengaja tidak ada: status penerbangan (delay/batal) dan tipe pesawat, supaya skema tetap ringkas."* This must be updated to describe the v2.1 fields.
  - Section 3.1 `users`, 3.4 `flights`, 3.5 `flight_fares`, 3.6 `bookings`, and 3.7 `booking_passengers` need comprehensive documentation updates.

---

## 2. Logic Chain

1. **Database Migration Strategy**:
   - Because 15 migrations have already run in MySQL (`satu_tiket`), we must NOT edit existing migrations.
   - We must create a new additive migration: `database/migrations/2026_10_29_000001_enhance_flights_passengers_and_admin_support.php`.
   - To ensure full compatibility with PHPUnit tests (`sqlite` `:memory:`) as observed in Observation 1.2, column operations must be driver-safe:
     - New columns on `flights` (`aircraft_type`, `is_wide_body`, `transit_airport_id`, `transit_duration_minutes`, `status`) should check `!Schema::hasColumn(...)`.
     - `transit_airport_id` references `airports(id)` with `nullOnDelete()`.
     - Making `booking_passengers.id_number` nullable via `$table->string('id_number', 20)->nullable()->change()` is supported natively in Laravel 11/12/13.
     - Adding `'grace_period'` to `bookings.status`: in MySQL, execute `DB::statement("ALTER TABLE bookings MODIFY COLUMN status ENUM('pending_payment', 'paid', 'grace_period', 'expired', 'cancelled') NOT NULL DEFAULT 'pending_payment'")`. In SQLite, change column definition via Schema builder to `string('status', 30)->default('pending_payment')->change()`.
     - `users.role` check via `!Schema::hasColumn('users', 'role')` ensures idempotency whether running against fresh SQLite or existing MySQL.

2. **Model Integrity & Business Logic**:
   - `Flight`: Worker must add the 5 new attributes to `$fillable`, cast `is_wide_body` to `boolean`, cast `transit_duration_minutes` to `integer`, and add `transitAirport()` relation.
   - `Flight` seat locking: `getSeatsTakenCount()` and `getTakenSeatNumbers()` must query `whereIn('status', ['pending_payment', 'grace_period'])` so seats remain locked during the 3-minute grace period.
   - `FlightFare`: Worker must add `seat_fee_standard` and `seat_fee_premium` to `$fillable` and cast them to `integer`.
   - `BookingPassenger`: Worker must add `is_mononym` and `seat_fee` to `$fillable`, and cast `is_mononym` to `boolean`, `seat_fee` to `integer`.
   - `Booking`: Worker must add `fare_breakdown` to `$fillable` and cast to `array`.
   - `User`: Worker must provide `isAdmin(): bool => $this->role === 'admin'`.

3. **Seeder Architecture**:
   - Create `database/seeders/AdminUserSeeder.php` using `User::updateOrCreate(['email' => 'admin@1tiket.test'], ...)` with role `'admin'` and hashed password `'password'`.
   - Update `DatabaseSeeder.php` to register `AdminUserSeeder::class` and `VoucherSeeder::class`.

4. **Schema Documentation Consistency**:
   - Both `schema_1tiket.dbml` and `DB_SCHEMA_1Tiket.md` must be updated to eliminate contradictions (such as the legacy note claiming there is no admin and no aircraft type).

---

## 3. Caveats

- **Existing Database Data**: Running migration on MySQL with existing flights will set default values (`aircraft_type = 'Boeing 737-800'`, `is_wide_body = false`, `status = 'scheduled'`). This is intentional and avoids breaking existing flights.
- **SQLite vs MySQL ENUM behavior**: SQLite does not strictly enforce enum types; it stores enums as strings. Validation in Laravel controllers/requests enforces strict enum values across both database engines.
- **Round-Trip columns in `bookings`**: Migration `2026_10_16_061140` previously added round-trip columns (`trip_type`, `return_flight_id`, etc.). DBML documentation should document these alongside the new v2.1 columns so the schema document reflects the complete real-world database.

---

## 4. Conclusion & Concrete Recommendations

The Worker for Milestone 1 should execute the following precise implementations:

### 4.1 Migration File: `database/migrations/2026_10_29_000001_enhance_flights_passengers_and_admin_support.php`
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Flights table enhancements
        Schema::table('flights', function (Blueprint $table) {
            if (!Schema::hasColumn('flights', 'aircraft_type')) {
                $table->string('aircraft_type', 50)->default('Boeing 737-800')->after('flight_number');
            }
            if (!Schema::hasColumn('flights', 'is_wide_body')) {
                $table->boolean('is_wide_body')->default(false)->after('aircraft_type');
            }
            if (!Schema::hasColumn('flights', 'transit_airport_id')) {
                $table->foreignId('transit_airport_id')->nullable()->after('destination_airport_id')->constrained('airports')->nullOnDelete();
            }
            if (!Schema::hasColumn('flights', 'transit_duration_minutes')) {
                $table->integer('transit_duration_minutes')->nullable()->after('transit_airport_id');
            }
            if (!Schema::hasColumn('flights', 'status')) {
                $table->string('status', 20)->default('scheduled')->after('arrival_at');
            }
        });

        // 2. Flight fares table enhancements
        Schema::table('flight_fares', function (Blueprint $table) {
            if (!Schema::hasColumn('flight_fares', 'seat_fee_standard')) {
                $table->integer('seat_fee_standard')->default(0)->after('price');
            }
            if (!Schema::hasColumn('flight_fares', 'seat_fee_premium')) {
                $table->integer('seat_fee_premium')->default(35000)->after('seat_fee_standard');
            }
        });

        // 3. Booking passengers table enhancements
        Schema::table('booking_passengers', function (Blueprint $table) {
            $table->string('id_number', 20)->nullable()->change();

            if (!Schema::hasColumn('booking_passengers', 'is_mononym')) {
                $table->boolean('is_mononym')->default(false)->after('full_name');
            }
            if (!Schema::hasColumn('booking_passengers', 'seat_fee')) {
                $table->integer('seat_fee')->default(0)->after('seat_number');
            }
        });

        // 4. Bookings table enhancements
        Schema::table('bookings', function (Blueprint $table) {
            if (!Schema::hasColumn('bookings', 'fare_breakdown')) {
                $table->json('fare_breakdown')->nullable()->after('total_amount');
            }
        });

        // Update status enum on bookings for MySQL, or ensure string for SQLite
        if (DB::getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE bookings MODIFY COLUMN status ENUM('pending_payment', 'paid', 'grace_period', 'expired', 'cancelled') NOT NULL DEFAULT 'pending_payment'");
        } else {
            Schema::table('bookings', function (Blueprint $table) {
                $table->string('status', 30)->default('pending_payment')->change();
            });
        }

        // 5. Users table role column safety
        if (!Schema::hasColumn('users', 'role')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('role', 20)->default('customer')->after('phone');
            });
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE bookings MODIFY COLUMN status ENUM('pending_payment', 'paid', 'expired', 'cancelled') NOT NULL DEFAULT 'pending_payment'");
        }

        Schema::table('bookings', function (Blueprint $table) {
            if (Schema::hasColumn('bookings', 'fare_breakdown')) {
                $table->dropColumn('fare_breakdown');
            }
        });

        Schema::table('booking_passengers', function (Blueprint $table) {
            if (Schema::hasColumn('booking_passengers', 'seat_fee')) {
                $table->dropColumn('seat_fee');
            }
            if (Schema::hasColumn('booking_passengers', 'is_mononym')) {
                $table->dropColumn('is_mononym');
            }
        });

        Schema::table('flight_fares', function (Blueprint $table) {
            if (Schema::hasColumn('flight_fares', 'seat_fee_premium')) {
                $table->dropColumn('seat_fee_premium');
            }
            if (Schema::hasColumn('flight_fares', 'seat_fee_standard')) {
                $table->dropColumn('seat_fee_standard');
            }
        });

        Schema::table('flights', function (Blueprint $table) {
            if (Schema::hasColumn('flights', 'transit_airport_id')) {
                $table->dropForeign(['transit_airport_id']);
                $table->dropColumn('transit_airport_id');
            }
            $cols = [];
            foreach (['aircraft_type', 'is_wide_body', 'transit_duration_minutes', 'status'] as $c) {
                if (Schema::hasColumn('flights', $c)) {
                    $cols[] = $c;
                }
            }
            if (!empty($cols)) {
                $table->dropColumn($cols);
            }
        });
    }
};
```

### 4.2 Model Updates
1. `app/Models/Flight.php`:
   - `$fillable`: add `'aircraft_type'`, `'is_wide_body'`, `'transit_airport_id'`, `'transit_duration_minutes'`, `'status'`.
   - `$casts`: add `'is_wide_body' => 'boolean'`, `'transit_duration_minutes' => 'integer'`.
   - Add method:
     ```php
     public function transitAirport()
     {
         return $this->belongsTo(Airport::class, 'transit_airport_id');
     }
     ```
   - Update `getSeatsTakenCount()` and `getTakenSeatNumbers()`:
     Replace `->where('status', 'pending_payment')` with `->whereIn('status', ['pending_payment', 'grace_period'])`.

2. `app/Models/FlightFare.php`:
   - `$fillable`: add `'seat_fee_standard'`, `'seat_fee_premium'`.
   - Add `$casts`:
     ```php
     protected $casts = [
         'price' => 'integer',
         'seats_total' => 'integer',
         'seat_fee_standard' => 'integer',
         'seat_fee_premium' => 'integer',
     ];
     ```

3. `app/Models/BookingPassenger.php`:
   - `$fillable`: add `'is_mononym'`, `'seat_fee'`.
   - Add `$casts`:
     ```php
     protected $casts = [
         'is_mononym' => 'boolean',
         'seat_fee' => 'integer',
     ];
     ```

4. `app/Models/Booking.php`:
   - `$fillable`: add `'fare_breakdown'`.
   - `$casts`: add `'fare_breakdown' => 'array'`.

5. `app/Models/User.php`:
   - Add helper method:
     ```php
     public function isAdmin(): bool
     {
         return $this->role === 'admin';
     }
     ```

### 4.3 Seeder Updates
1. `database/seeders/AdminUserSeeder.php`:
   ```php
   <?php

   namespace Database\Seeders;

   use App\Models\User;
   use Illuminate\Database\Seeder;
   use Illuminate\Support\Facades\Hash;

   class AdminUserSeeder extends Seeder
   {
       public function run(): void
       {
           User::updateOrCreate(
               ['email' => 'admin@1tiket.test'],
               [
                   'name' => 'Administrator 1Tiket',
                   'phone' => '081198765432',
                   'role' => 'admin',
                   'password' => Hash::make('password'),
               ]
           );
       }
   }
   ```
2. `database/seeders/DatabaseSeeder.php`:
   Register `AdminUserSeeder::class` and `VoucherSeeder::class` inside `$this->call([...])`.

### 4.4 Documentation Updates
1. `schema_1tiket.dbml`:
   - Add `Enum flight_status { scheduled delayed departed cancelled }`.
   - Update `Enum booking_status` with `grace_period`.
   - Update `Table users`: add `role varchar(20)`, `points_balance integer`.
   - Update `Table flights`: add `aircraft_type`, `is_wide_body`, `transit_airport_id`, `transit_duration_minutes`, `status`, and `Ref: flights.transit_airport_id > airports.id`.
   - Update `Table flight_fares`: add `seat_fee_standard`, `seat_fee_premium`.
   - Update `Table booking_passengers`: `id_number varchar(20) [null]`, add `is_mononym`, `seat_fee`, `return_seat_number`, `return_ticket_number`.
   - Update `Table bookings`: add `fare_breakdown json`, `trip_type`, `return_flight_id`, `return_unit_price`, `return_cabin_class`, `voucher_code`, `discount_amount`, `addons_total`, `addons_data`.
   - Add `Table vouchers` block.

2. `DB_SCHEMA_1Tiket.md`:
   - Update Mermaid ER diagram with new columns.
   - Revise Section 3.1 (`users` with role admin/customer), Section 3.4 (`flights` with aircraft model, wide body flag, transit details, and status), Section 3.5 (`flight_fares` with standard and premium seat fees), Section 3.6 (`bookings` with PM 20/2019 fare breakdown snapshot and 3-minute grace period lifecycle), and Section 3.7 (`booking_passengers` with optional initial NIK, mononym duplication, and seat fees).

---

## 5. Verification Method

Once Worker M1 implements the above recommendations, execute the following independent verification steps:

1. **Run Migration on MySQL**:
   ```powershell
   php artisan migrate
   ```
   *Expected outcome*: Migration `2026_10_29_000001_enhance_flights_passengers_and_admin_support` runs cleanly.

2. **Run Admin Seeder**:
   ```powershell
   php artisan db:seed --class=AdminUserSeeder
   ```
   *Verification query*:
   ```powershell
   php artisan tinker --execute="dump(App\Models\User::where('email', 'admin@1tiket.test')->first()->only(['id', 'email', 'role']));"
   ```
   *Expected outcome*: User exists with `role => "admin"`.

3. **Verify SQLite & Migration Compatibility in Testing**:
   ```powershell
   php artisan test
   ```
   *Expected outcome*: Passes without SQL syntax errors on SQLite in-memory database.

4. **Inspect Table Columns in MySQL**:
   ```powershell
   php artisan tinker --execute="dump(Schema::hasColumns('flights', ['aircraft_type', 'is_wide_body', 'transit_airport_id', 'transit_duration_minutes', 'status']));"
   php artisan tinker --execute="dump(Schema::hasColumns('flight_fares', ['seat_fee_standard', 'seat_fee_premium']));"
   php artisan tinker --execute="dump(Schema::hasColumns('booking_passengers', ['is_mononym', 'seat_fee']));"
   php artisan tinker --execute="dump(Schema::hasColumns('bookings', ['fare_breakdown']));"
   ```
   *Expected outcome*: All return `true`.

5. **Invalidation Conditions**:
   - If `bookings.status` cannot accept `'grace_period'`, or if `booking_passengers.id_number` throws a NOT NULL violation when null is supplied, this recommendation must be revised.
