<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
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

    /**
     * Reverse the migrations.
     */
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
