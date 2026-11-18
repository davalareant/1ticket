<?php

namespace Database\Seeders;

use App\Models\Airline;
use App\Models\Airport;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FlightSeeder extends Seeder
{
    public function run(): void
    {
        $airlines = Airline::all()->keyBy('code');
        $airports = Airport::all()->keyBy('iata_code');

        if ($airlines->isEmpty() || $airports->isEmpty()) {
            return;
        }

        // Popular routes with duration in minutes and base price
        $routes = [
            // Major trunk routes (high frequency)
            ['origin' => 'CGK', 'dest' => 'DPS', 'duration' => 110, 'base_eco' => 850000, 'daily' => 5],
            ['origin' => 'DPS', 'dest' => 'CGK', 'duration' => 110, 'base_eco' => 850000, 'daily' => 5],
            ['origin' => 'CGK', 'dest' => 'SUB', 'duration' => 90,  'base_eco' => 750000, 'daily' => 4],
            ['origin' => 'SUB', 'dest' => 'CGK', 'duration' => 90,  'base_eco' => 750000, 'daily' => 4],
            ['origin' => 'CGK', 'dest' => 'KNO', 'duration' => 135, 'base_eco' => 1100000, 'daily' => 4],
            ['origin' => 'KNO', 'dest' => 'CGK', 'duration' => 135, 'base_eco' => 1100000, 'daily' => 4],
            ['origin' => 'SUB', 'dest' => 'UPG', 'duration' => 95,  'base_eco' => 890000, 'daily' => 3],
            ['origin' => 'UPG', 'dest' => 'SUB', 'duration' => 95,  'base_eco' => 890000, 'daily' => 3],
            ['origin' => 'CGK', 'dest' => 'UPG', 'duration' => 140, 'base_eco' => 1250000, 'daily' => 3],
            ['origin' => 'UPG', 'dest' => 'CGK', 'duration' => 140, 'base_eco' => 1250000, 'daily' => 3],
            ['origin' => 'CGK', 'dest' => 'JOG', 'duration' => 70,  'base_eco' => 620000, 'daily' => 3],
            ['origin' => 'JOG', 'dest' => 'CGK', 'duration' => 70,  'base_eco' => 620000, 'daily' => 3],
            ['origin' => 'CGK', 'dest' => 'BPN', 'duration' => 130, 'base_eco' => 1150000, 'daily' => 3],
            ['origin' => 'BPN', 'dest' => 'CGK', 'duration' => 130, 'base_eco' => 1150000, 'daily' => 3],
            ['origin' => 'CGK', 'dest' => 'PLM', 'duration' => 65,  'base_eco' => 580000, 'daily' => 2],
            ['origin' => 'PLM', 'dest' => 'CGK', 'duration' => 65,  'base_eco' => 580000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'PKU', 'duration' => 100, 'base_eco' => 920000, 'daily' => 2],
            ['origin' => 'PKU', 'dest' => 'CGK', 'duration' => 100, 'base_eco' => 920000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'BTH', 'duration' => 105, 'base_eco' => 950000, 'daily' => 2],
            ['origin' => 'BTH', 'dest' => 'CGK', 'duration' => 105, 'base_eco' => 950000, 'daily' => 2],
            ['origin' => 'SUB', 'dest' => 'DPS', 'duration' => 55,  'base_eco' => 490000, 'daily' => 3],
            ['origin' => 'DPS', 'dest' => 'SUB', 'duration' => 55,  'base_eco' => 490000, 'daily' => 3],
            ['origin' => 'DPS', 'dest' => 'LOP', 'duration' => 40,  'base_eco' => 380000, 'daily' => 2],
            ['origin' => 'LOP', 'dest' => 'DPS', 'duration' => 40,  'base_eco' => 380000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'LOP', 'duration' => 120, 'base_eco' => 780000, 'daily' => 3],
            ['origin' => 'LOP', 'dest' => 'CGK', 'duration' => 120, 'base_eco' => 780000, 'daily' => 3],
            ['origin' => 'CGK', 'dest' => 'YIA', 'duration' => 70,  'base_eco' => 620000, 'daily' => 3],
            ['origin' => 'YIA', 'dest' => 'CGK', 'duration' => 70,  'base_eco' => 620000, 'daily' => 3],
            ['origin' => 'CGK', 'dest' => 'LBJ', 'duration' => 145, 'base_eco' => 1450000, 'daily' => 3],
            ['origin' => 'LBJ', 'dest' => 'CGK', 'duration' => 145, 'base_eco' => 1450000, 'daily' => 3],
            ['origin' => 'CGK', 'dest' => 'SOQ', 'duration' => 240, 'base_eco' => 2350000, 'daily' => 2],
            ['origin' => 'SOQ', 'dest' => 'CGK', 'duration' => 240, 'base_eco' => 2350000, 'daily' => 2],
            ['origin' => 'UPG', 'dest' => 'MDC', 'duration' => 105, 'base_eco' => 980000, 'daily' => 2],
            ['origin' => 'HLP', 'dest' => 'SUB', 'duration' => 85, 'base_eco' => 780000, 'daily' => 3],
            ['origin' => 'SUB', 'dest' => 'HLP', 'duration' => 85, 'base_eco' => 780000, 'daily' => 3],
            ['origin' => 'HLP', 'dest' => 'DPS', 'duration' => 110, 'base_eco' => 890000, 'daily' => 3],
            ['origin' => 'DPS', 'dest' => 'HLP', 'duration' => 110, 'base_eco' => 890000, 'daily' => 3],
            ['origin' => 'HLP', 'dest' => 'YIA', 'duration' => 65, 'base_eco' => 640000, 'daily' => 3],
            ['origin' => 'YIA', 'dest' => 'HLP', 'duration' => 65, 'base_eco' => 640000, 'daily' => 3],
            ['origin' => 'HLP', 'dest' => 'SRG', 'duration' => 60, 'base_eco' => 590000, 'daily' => 2],
            ['origin' => 'SRG', 'dest' => 'HLP', 'duration' => 60, 'base_eco' => 590000, 'daily' => 2],
            ['origin' => 'HLP', 'dest' => 'PLM', 'duration' => 65, 'base_eco' => 590000, 'daily' => 2],
            ['origin' => 'PLM', 'dest' => 'HLP', 'duration' => 65, 'base_eco' => 590000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'DTB', 'duration' => 125, 'base_eco' => 1150000, 'daily' => 2],
            ['origin' => 'DTB', 'dest' => 'CGK', 'duration' => 125, 'base_eco' => 1150000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'TJQ', 'duration' => 65, 'base_eco' => 620000, 'daily' => 3],
            ['origin' => 'TJQ', 'dest' => 'CGK', 'duration' => 65, 'base_eco' => 620000, 'daily' => 3],
            ['origin' => 'CGK', 'dest' => 'TKG', 'duration' => 50, 'base_eco' => 480000, 'daily' => 3],
            ['origin' => 'TKG', 'dest' => 'CGK', 'duration' => 50, 'base_eco' => 480000, 'daily' => 3],
            ['origin' => 'CGK', 'dest' => 'BTJ', 'duration' => 165, 'base_eco' => 1350000, 'daily' => 2],
            ['origin' => 'BTJ', 'dest' => 'CGK', 'duration' => 165, 'base_eco' => 1350000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'PDG', 'duration' => 105, 'base_eco' => 880000, 'daily' => 3],
            ['origin' => 'PDG', 'dest' => 'CGK', 'duration' => 105, 'base_eco' => 880000, 'daily' => 3],
            ['origin' => 'CGK', 'dest' => 'DJB', 'duration' => 80, 'base_eco' => 720000, 'daily' => 2],
            ['origin' => 'DJB', 'dest' => 'CGK', 'duration' => 80, 'base_eco' => 720000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'BKS', 'duration' => 75, 'base_eco' => 690000, 'daily' => 2],
            ['origin' => 'BKS', 'dest' => 'CGK', 'duration' => 75, 'base_eco' => 690000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'PGK', 'duration' => 70, 'base_eco' => 640000, 'daily' => 2],
            ['origin' => 'PGK', 'dest' => 'CGK', 'duration' => 70, 'base_eco' => 640000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'SRG', 'duration' => 65, 'base_eco' => 570000, 'daily' => 3],
            ['origin' => 'SRG', 'dest' => 'CGK', 'duration' => 65, 'base_eco' => 570000, 'daily' => 3],
            ['origin' => 'CGK', 'dest' => 'SOC', 'duration' => 70, 'base_eco' => 610000, 'daily' => 3],
            ['origin' => 'SOC', 'dest' => 'CGK', 'duration' => 70, 'base_eco' => 610000, 'daily' => 3],
            ['origin' => 'CGK', 'dest' => 'MLG', 'duration' => 85, 'base_eco' => 730000, 'daily' => 2],
            ['origin' => 'MLG', 'dest' => 'CGK', 'duration' => 85, 'base_eco' => 730000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'BWX', 'duration' => 100, 'base_eco' => 890000, 'daily' => 2],
            ['origin' => 'BWX', 'dest' => 'CGK', 'duration' => 100, 'base_eco' => 890000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'BDJ', 'duration' => 100, 'base_eco' => 920000, 'daily' => 3],
            ['origin' => 'BDJ', 'dest' => 'CGK', 'duration' => 100, 'base_eco' => 920000, 'daily' => 3],
            ['origin' => 'CGK', 'dest' => 'PNK', 'duration' => 90, 'base_eco' => 860000, 'daily' => 3],
            ['origin' => 'PNK', 'dest' => 'CGK', 'duration' => 90, 'base_eco' => 860000, 'daily' => 3],
            ['origin' => 'CGK', 'dest' => 'PKY', 'duration' => 95, 'base_eco' => 890000, 'daily' => 2],
            ['origin' => 'PKY', 'dest' => 'CGK', 'duration' => 95, 'base_eco' => 890000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'TRK', 'duration' => 160, 'base_eco' => 1390000, 'daily' => 2],
            ['origin' => 'TRK', 'dest' => 'CGK', 'duration' => 160, 'base_eco' => 1390000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'AAP', 'duration' => 135, 'base_eco' => 1190000, 'daily' => 2],
            ['origin' => 'AAP', 'dest' => 'CGK', 'duration' => 135, 'base_eco' => 1190000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'BEJ', 'duration' => 155, 'base_eco' => 1450000, 'daily' => 2],
            ['origin' => 'BEJ', 'dest' => 'CGK', 'duration' => 155, 'base_eco' => 1450000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'MDC', 'duration' => 195, 'base_eco' => 1650000, 'daily' => 2],
            ['origin' => 'MDC', 'dest' => 'CGK', 'duration' => 195, 'base_eco' => 1650000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'PLW', 'duration' => 160, 'base_eco' => 1380000, 'daily' => 2],
            ['origin' => 'PLW', 'dest' => 'CGK', 'duration' => 160, 'base_eco' => 1380000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'KDI', 'duration' => 165, 'base_eco' => 1420000, 'daily' => 2],
            ['origin' => 'KDI', 'dest' => 'CGK', 'duration' => 165, 'base_eco' => 1420000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'GTO', 'duration' => 185, 'base_eco' => 1550000, 'daily' => 2],
            ['origin' => 'GTO', 'dest' => 'CGK', 'duration' => 185, 'base_eco' => 1550000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'AMQ', 'duration' => 215, 'base_eco' => 1850000, 'daily' => 2],
            ['origin' => 'AMQ', 'dest' => 'CGK', 'duration' => 215, 'base_eco' => 1850000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'TTE', 'duration' => 225, 'base_eco' => 1950000, 'daily' => 2],
            ['origin' => 'TTE', 'dest' => 'CGK', 'duration' => 225, 'base_eco' => 1950000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'DJJ', 'duration' => 310, 'base_eco' => 2850000, 'daily' => 2],
            ['origin' => 'DJJ', 'dest' => 'CGK', 'duration' => 310, 'base_eco' => 2850000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'TIM', 'duration' => 275, 'base_eco' => 2650000, 'daily' => 2],
            ['origin' => 'TIM', 'dest' => 'CGK', 'duration' => 275, 'base_eco' => 2650000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'MKW', 'duration' => 270, 'base_eco' => 2550000, 'daily' => 2],
            ['origin' => 'MKW', 'dest' => 'CGK', 'duration' => 270, 'base_eco' => 2550000, 'daily' => 2],
            ['origin' => 'CGK', 'dest' => 'KOE', 'duration' => 175, 'base_eco' => 1480000, 'daily' => 2],
            ['origin' => 'KOE', 'dest' => 'CGK', 'duration' => 175, 'base_eco' => 1480000, 'daily' => 2],
            ['origin' => 'DPS', 'dest' => 'LBJ', 'duration' => 65, 'base_eco' => 790000, 'daily' => 3],
            ['origin' => 'LBJ', 'dest' => 'DPS', 'duration' => 65, 'base_eco' => 790000, 'daily' => 3],
            ['origin' => 'DPS', 'dest' => 'KOE', 'duration' => 105, 'base_eco' => 980000, 'daily' => 2],
            ['origin' => 'KOE', 'dest' => 'DPS', 'duration' => 105, 'base_eco' => 980000, 'daily' => 2],
            ['origin' => 'DPS', 'dest' => 'TMC', 'duration' => 75, 'base_eco' => 850000, 'daily' => 2],
            ['origin' => 'TMC', 'dest' => 'DPS', 'duration' => 75, 'base_eco' => 850000, 'daily' => 2],
            ['origin' => 'SUB', 'dest' => 'BDJ', 'duration' => 70, 'base_eco' => 680000, 'daily' => 2],
            ['origin' => 'BDJ', 'dest' => 'SUB', 'duration' => 70, 'base_eco' => 680000, 'daily' => 2],
            ['origin' => 'SUB', 'dest' => 'BPN', 'duration' => 85, 'base_eco' => 790000, 'daily' => 3],
            ['origin' => 'BPN', 'dest' => 'SUB', 'duration' => 85, 'base_eco' => 790000, 'daily' => 3],
            ['origin' => 'SUB', 'dest' => 'KOE', 'duration' => 125, 'base_eco' => 1100000, 'daily' => 2],
            ['origin' => 'KOE', 'dest' => 'SUB', 'duration' => 125, 'base_eco' => 1100000, 'daily' => 2],
            ['origin' => 'UPG', 'dest' => 'KDI', 'duration' => 55, 'base_eco' => 550000, 'daily' => 2],
            ['origin' => 'KDI', 'dest' => 'UPG', 'duration' => 55, 'base_eco' => 550000, 'daily' => 2],
            ['origin' => 'UPG', 'dest' => 'PLW', 'duration' => 70, 'base_eco' => 650000, 'daily' => 2],
            ['origin' => 'PLW', 'dest' => 'UPG', 'duration' => 70, 'base_eco' => 650000, 'daily' => 2],
            ['origin' => 'UPG', 'dest' => 'AMQ', 'duration' => 105, 'base_eco' => 990000, 'daily' => 2],
            ['origin' => 'AMQ', 'dest' => 'UPG', 'duration' => 105, 'base_eco' => 990000, 'daily' => 2],
            ['origin' => 'UPG', 'dest' => 'DJJ', 'duration' => 215, 'base_eco' => 2100000, 'daily' => 2],
            ['origin' => 'DJJ', 'dest' => 'UPG', 'duration' => 215, 'base_eco' => 2100000, 'daily' => 2],

        ];

        $airlineList = $airlines->values();
        $departureSlots = [
            // slot times in local hours
            ['hour' => 6,  'minute' => 0,  'factor' => 0.95],
            ['hour' => 9,  'minute' => 30, 'factor' => 1.05],
            ['hour' => 13, 'minute' => 15, 'factor' => 1.00],
            ['hour' => 16, 'minute' => 45, 'factor' => 1.10],
            ['hour' => 19, 'minute' => 30, 'factor' => 0.90],
        ];

        $today = Carbon::today('UTC');
        $now = Carbon::now('UTC');

        $flightBatch = [];
        $fareBatch = [];
        $flightCounter = (int) (DB::table('flights')->max('id') ?? 0) + 1;

        // Pre-create sequences
        foreach ($routes as $routeIndex => $r) {
            $origin = $airports[$r['origin']] ?? null;
            $dest = $airports[$r['dest']] ?? null;

            if (!$origin || !$dest) {
                continue;
            }

            // Skip if this route already has scheduled flights
            $alreadyExists = DB::table('flights')
                ->where('origin_airport_id', $origin->id)
                ->where('destination_airport_id', $dest->id)
                ->exists();
            if ($alreadyExists) {
                continue;
            }

            // Timezone offset for origin airport to calculate accurate UTC departure
            $originTz = new \DateTimeZone($origin->timezone);

            for ($day = 0; $day < 60; $day++) {
                $currentDay = $today->copy()->addDays($day);

                $dailyCount = min($r['daily'], count($departureSlots));
                for ($slot = 0; $slot < $dailyCount; $slot++) {
                    $airline = $airlineList[($routeIndex + $slot + $day) % $airlineList->count()];
                    $timeSlot = $departureSlots[$slot];

                    // Local departure time
                    $localDep = Carbon::create(
                        $currentDay->year,
                        $currentDay->month,
                        $currentDay->day,
                        $timeSlot['hour'],
                        $timeSlot['minute'],
                        0,
                        $origin->timezone
                    );

                    // Convert to UTC
                    $depUtc = $localDep->copy()->setTimezone('UTC');
                    $arrUtc = $depUtc->copy()->addMinutes($r['duration']);

                    $flightNum = $airline->code . (100 + ($routeIndex * 10) + $slot + 1);

                    $flightBatch[] = [
                        'id' => $flightCounter,
                        'airline_id' => $airline->id,
                        'flight_number' => $flightNum,
                        'origin_airport_id' => $origin->id,
                        'destination_airport_id' => $dest->id,
                        'departure_at' => $depUtc->format('Y-m-d H:i:s'),
                        'arrival_at' => $arrUtc->format('Y-m-d H:i:s'),
                        'created_at' => $now->format('Y-m-d H:i:s'),
                        'updated_at' => $now->format('Y-m-d H:i:s'),
                    ];

                    // Economy price: round to nearest 10,000
                    $ecoPrice = round(($r['base_eco'] * $timeSlot['factor']) / 10000) * 10000;
                    // Business price ~2.2x to 2.5x economy
                    $bizPrice = round(($ecoPrice * 2.3) / 50000) * 50000;

                    $fareBatch[] = [
                        'flight_id' => $flightCounter,
                        'cabin_class' => 'economy',
                        'price' => (int) $ecoPrice,
                        'seats_total' => 120,
                        'created_at' => $now->format('Y-m-d H:i:s'),
                        'updated_at' => $now->format('Y-m-d H:i:s'),
                    ];

                    $fareBatch[] = [
                        'flight_id' => $flightCounter,
                        'cabin_class' => 'business',
                        'price' => (int) $bizPrice,
                        'seats_total' => 16,
                        'created_at' => $now->format('Y-m-d H:i:s'),
                        'updated_at' => $now->format('Y-m-d H:i:s'),
                    ];

                    $flightCounter++;

                    // Chunk inserts to keep memory low and speed fast
                    if (count($flightBatch) >= 500) {
                        DB::table('flights')->insert($flightBatch);
                        DB::table('flight_fares')->insert($fareBatch);
                        $flightBatch = [];
                        $fareBatch = [];
                    }
                }
            }
        }

        if (!empty($flightBatch)) {
            DB::table('flights')->insert($flightBatch);
            DB::table('flight_fares')->insert($fareBatch);
        }
    }
}
