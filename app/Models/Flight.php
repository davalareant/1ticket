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

    public function getSeatsTakenCount(string $cabinClass): int
    {
        $outboundCount = BookingPassenger::whereHas('booking', function ($query) use ($cabinClass) {
            $query->where('flight_id', $this->id)
                ->where('cabin_class', $cabinClass)
                ->where(function ($q) {
                    $q->where('status', 'paid')
                      ->orWhere(function ($sub) {
                          $sub->whereIn('status', ['pending_payment', 'grace_period'])
                              ->where('expires_at', '>', now()->subMinutes(3));
                      });
                });
        })->count();

        $returnCount = BookingPassenger::whereHas('booking', function ($query) use ($cabinClass) {
            $query->where('return_flight_id', $this->id)
                ->where('return_cabin_class', $cabinClass)
                ->where(function ($q) {
                    $q->where('status', 'paid')
                      ->orWhere(function ($sub) {
                          $sub->whereIn('status', ['pending_payment', 'grace_period'])
                              ->where('expires_at', '>', now()->subMinutes(3));
                      });
                });
        })->count();

        return $outboundCount + $returnCount;
    }

    public function getTakenSeatNumbers(string $cabinClass): array
    {
        $outboundSeats = BookingPassenger::whereHas('booking', function ($query) use ($cabinClass) {
            $query->where('flight_id', $this->id)
                ->where('cabin_class', $cabinClass)
                ->where(function ($q) {
                    $q->where('status', 'paid')
                      ->orWhere(function ($sub) {
                          $sub->whereIn('status', ['pending_payment', 'grace_period'])
                              ->where('expires_at', '>', now()->subMinutes(3));
                      });
                });
        })
        ->whereNotNull('seat_number')
        ->pluck('seat_number')
        ->all();

        $returnSeats = BookingPassenger::whereHas('booking', function ($query) use ($cabinClass) {
            $query->where('return_flight_id', $this->id)
                ->where('return_cabin_class', $cabinClass)
                ->where(function ($q) {
                    $q->where('status', 'paid')
                      ->orWhere(function ($sub) {
                          $sub->whereIn('status', ['pending_payment', 'grace_period'])
                              ->where('expires_at', '>', now()->subMinutes(3));
                      });
                });
        })
        ->whereNotNull('return_seat_number')
        ->pluck('return_seat_number')
        ->all();

        return array_values(array_unique(array_merge($outboundSeats, $returnSeats)));
    }
}
