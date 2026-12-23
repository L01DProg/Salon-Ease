<?php

namespace App\Http\Controllers;

use App\Models\ServiceArea;
use Illuminate\Http\Request;

class ServiceAreController extends Controller
{
    public function index()
    {
        $areas = ServiceArea::where('is_active', true)->get();

        return response()->json($areas);
    }
}
