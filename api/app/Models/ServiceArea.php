<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ServiceArea extends Model
{
    protected $fillable = [
        'area_name',
        'city',
        'postal_code',
        'is_active'
    ];
}
