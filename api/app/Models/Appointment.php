<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Appointment extends Model
{
    protected $fillable = [
        'customer_id',
        'staff_id',
        'service_area_id',
        'appointment_date',
        'start_time',
        'end_time',
        'booking_type',
        'address',
        'total_price',
        'travel_buffer',
        'status',
        'notes'
    ];

    public function customer()
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    public function staff()
    {
        return $this->belongsTo(User::class, 'staff_id');
    }

    public function services()
    {
        return $this->hasMany(AppointmentService::class);
    }

    public function serviceArea()
    {
        return $this->belongsTo(ServiceArea::class);
    }
}
