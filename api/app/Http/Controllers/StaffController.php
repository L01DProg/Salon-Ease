<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\StaffSchedule;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class StaffController extends Controller
{

    public function appointments(Request $request)
    {
        $appointments = Appointment::with([
            'customer',
            'services.service'
        ])
            ->where('staff_id', $request->user()->id)
            ->latest('appointment_date')
            ->latest('start_time')
            ->get();

        return response()->json([
            'message' => 'Staff appointments retrieved successfully.',
            'appointments' => $appointments
        ], 200);
    }

    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => [
                'required',
                Rule::in(['Confirmed', 'Preparing', 'Completed'])
            ]
        ]);

        $appointment = Appointment::where('staff_id', $request->user()->id)
            ->findOrFail($id);

        if (in_array($appointment->status, ['Completed', 'Cancelled'])) {
            return response()->json([
                'message' => 'This appointment can no longer be updated.'
            ], 422);
        }

        $appointment->status = $request->status;
        $appointment->save();

        return response()->json([
            'message' => 'Appointment status updated successfully.',
            'appointment' => $appointment->load([
                'customer',
                'services.service'
            ])
        ], 200);
    }
    public function index()
    {
        $staff = User::where('role', 'Staff')
            ->where('is_active', true)
            ->select('id', 'name', 'email', 'phone_number')
            ->orderBy('name')
            ->get();

        return response()->json([
            'message' => 'Staff retrieved successfully.',
            'staff' => $staff
        ], 200);
    }

    public function show($id)
    {
        $staff = User::where('role', 'Staff')
            ->where('is_active', true)
            ->select('id', 'name', 'email', 'phone_number')
            ->find($id);

        if (!$staff) {
            return response()->json([
                'message' => 'Staff member not found.'
            ], 404);
        }

        return response()->json([
            'staff' => $staff
        ], 200);
    }

    public function storeSchedule(Request $request)
    {
        $validated = $request->validate([
            'staff_id' => 'required|exists:users,id',
            'schedule_date' => 'required|date',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'is_available' => 'sometimes|boolean',
        ]);

        $staff = \App\Models\User::where('id', $validated['staff_id'])
            ->where('role', 'Staff')
            ->first();

        if (!$staff) {
            return response()->json([
                'message' => 'Selected staff member does not exist.'
            ], 422);
        }

        $schedule = StaffSchedule::create([
            'staff_id' => $validated['staff_id'],
            'schedule_date' => $validated['schedule_date'],
            'start_time' => $validated['start_time'],
            'end_time' => $validated['end_time'],
            'is_available' => $validated['is_available'] ?? true,
        ]);

        return response()->json([
            'message' => 'Staff schedule created successfully.',
            'data' => $schedule->load('staff')
        ], 201);
    }

    public function updateSchedule(Request $request, $id)
    {
        $validated = $request->validate([
            'is_available' => 'required|boolean',
        ]);

        $schedule = StaffSchedule::find($id);

        if (!$schedule) {
            return response()->json([
                'message' => 'Schedule not found.'
            ], 404);
        }

        $schedule->update([
            'is_available' => $validated['is_available']
        ]);

        return response()->json([
            'message' => 'Schedule availability updated successfully.',
            'data' => $schedule->load('staff')
        ]);
    }

    public function schedules()
    {
        $schedules = StaffSchedule::with('staff:id,name,email,phone_number')
            ->orderBy('schedule_date', 'desc')
            ->orderBy('start_time', 'asc')
            ->get();

        return response()->json([
            'message' => 'Staff schedules retrieved successfully.',
            'data' => $schedules
        ], 200);
    }
}
