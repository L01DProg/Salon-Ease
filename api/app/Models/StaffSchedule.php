<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StaffSchedule extends Model
{
    protected $fillable = [
        'staff_id',
        'schedule_date',
        'start_time',
        'end_time',
        'is_available'
    ];

    protected function casts(): array
    {
        return [
            'schedule_date' => 'date',
            'is_available' => 'boolean'
        ];
    }

    public function staff()
    {
        return $this->belongsTo(User::class, 'staff_id');
    }
}
