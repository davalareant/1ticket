<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Flight extends Model
{
    use HasFactory;

    protected $fillable = [
        'airline_id',
        'flight_number',
        'origin_airport_id',
        'destination_airport_id',
        'departure_at',
        'arrival_at',
        'aircraft_type',
        'is_wide_body',
        'transit_airport_id',
        'transit_duration_minutes',
        'status',
    ];

    protected $casts = [
        'departure_at' => 'datetime',
        'arrival_at' => 'datetime',
        'is_wide_body' => 'boolean',
        'transit_duration_minutes' => 'integer',
    ];

    public function airline()
    {
        return $this->belongsTo(Airline::class);
    }

    public function originAirport()
    {
        return $this->belongsTo(Airport::class, 'origin_airport_id');
    }

    public function destinationAirport()
    {
        return $this->belongsTo(Airport::class, 'destination_airport_id');
    }

    public function transitAirport()
    {
        return $this->belongsTo(Airport::class, 'transit_airport_id');
    }

    public function fares()
    {
        return $this->hasMany(FlightFare::class);
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    public function returnBookings()
    {
        return $this->hasMany(Booking::class, 'return_flight_id');
    }

    /**
     * Helper to apply active booking status conditions (paid or active grace period).
     */
    protected function applyActiveBookingStatus($query)
    {
        return $query->where(function ($q) {
            $q->where('status', 'paid')
              ->orWhere(function ($sub) {
                  $sub->whereIn('status', ['pending_payment', 'grace_period'])
                      ->where('expires_at', '>', now()->subMinutes(3));
              });
        });
    }

    /**
     * Query passengers booked on this flight as the outbound leg.
     */
    protected function newOutboundPassengerQuery(string $cabinClass)
    {
        return BookingPassenger::whereHas('booking', function ($query) use ($cabinClass) {
            $query->where('flight_id', $this->id)
                ->where('cabin_class', $cabinClass);
            $this->applyActiveBookingStatus($query);
        });
    }

    /**
     * Query passengers booked on this flight as the return leg.
     */
    protected function newReturnPassengerQuery(string $cabinClass)
    {
        return BookingPassenger::whereHas('booking', function ($query) use ($cabinClass) {
            $query->where('return_flight_id', $this->id)
                ->where(function ($c) use ($cabinClass) {
                    $c->where('return_cabin_class', $cabinClass)
                      ->orWhere(function ($sub) use ($cabinClass) {
                          $sub->whereNull('return_cabin_class')
                              ->where('cabin_class', $cabinClass);
                      });
                });
            $this->applyActiveBookingStatus($query);
        });
    }

    /**
     * Total number of seats taken on this flight for a cabin class (outbound + return bookings).
     */
    public function getSeatsTakenCount(string $cabinClass): int
    {
        if (empty($this->id)) {
            return 0;
        }

        $cabinClass = strtolower(trim($cabinClass));
        $outboundCount = $this->newOutboundPassengerQuery($cabinClass)->count();
        $returnCount = $this->newReturnPassengerQuery($cabinClass)->count();

        return $outboundCount + $returnCount;
    }

    /**
     * All taken seat numbers on this flight for a cabin class (outbound seats + return seats).
     *
     * @return array<int, string>
     */
    public function getTakenSeatNumbers(string $cabinClass): array
    {
        if (empty($this->id)) {
            return [];
        }

        $cabinClass = strtolower(trim($cabinClass));

        $outboundSeats = $this->newOutboundPassengerQuery($cabinClass)
            ->whereNotNull('seat_number')
            ->where('seat_number', '!=', '')
            ->pluck('seat_number')
            ->all();

        $returnSeats = $this->newReturnPassengerQuery($cabinClass)
            ->whereNotNull('return_seat_number')
            ->where('return_seat_number', '!=', '')
            ->pluck('return_seat_number')
            ->all();

        $allSeats = array_map('strtoupper', array_map('trim', array_merge($outboundSeats, $returnSeats)));
        $cleanSeats = array_values(array_unique(array_filter($allSeats, fn ($s) => $s !== '' && $s !== null)));
        sort($cleanSeats, SORT_NATURAL);

        return $cleanSeats;
    }
}
