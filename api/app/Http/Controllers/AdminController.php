<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AdminController extends Controller
{
    private function isAdmin(Request $request)
    {
        return $request->user() && $request->user()->role === 'Admin';
    }

    public function appointments(Request $request)
    {
        if (!$this->isAdmin($request)) {
            return response()->json([
                'message' => 'Unauthorized access.'
            ], 403);
        }

        $appointments = Appointment::with([
            'customer:id,name,email',
            'staff:id,name,email'
        ])->latest()->get();

        return response()->json([
            'message' => 'Appointments retrieved successfully.',
            'data' => $appointments
        ]);
    }

    public function customers(Request $request)
    {
        if (!$this->isAdmin($request)) {
            return response()->json([
                'message' => 'Unauthorized access.'
            ], 403);
        }

        $customers = User::where('role', 'Customer')
            ->select(
                'id',
                'name',
                'email',
                'phone_number',
                'is_active',
                'created_at'
            )
            ->latest()
            ->get();

        return response()->json([
            'message' => 'Customers retrieved successfully.',
            'data' => $customers
        ]);
    }

    public function staff(Request $request)
    {
        if (!$this->isAdmin($request)) {
            return response()->json([
                'message' => 'Unauthorized access.'
            ], 403);
        }

        $staff = User::where('role', 'Staff')
            ->select(
                'id',
                'name',
                'email',
                'phone_number',
                'role',
                'is_active',
                'created_at'
            )
            ->latest()
            ->get();

        return response()->json([
            'message' => 'Staff retrieved successfully.',
            'data' => $staff
        ]);
    }

    public function storeStaff(Request $request)
    {
        if (!$this->isAdmin($request)) {
            return response()->json([
                'message' => 'Unauthorized access.'
            ], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'phone_number' => 'nullable|string|max:20',
            'password' => 'required|string|min:8',
            'role' => 'required|in:Staff'
        ]);

        $staff = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone_number' => $validated['phone_number'] ?? null,
            'password' => Hash::make($validated['password']),
            'role' => 'Staff',
            'is_active' => true
        ]);

        return response()->json([
            'message' => 'Staff account created successfully.',
            'data' => $staff->only([
                'id',
                'name',
                'email',
                'phone_number',
                'role',
                'is_active'
            ])
        ], 201);
    }

    public function updateAppointmentStatus(Request $request, $id)
    {
        if (!$this->isAdmin($request)) {
            return response()->json([
                'message' => 'Unauthorized access.'
            ], 403);
        }

        $validated = $request->validate([
            'status' => 'required|in:Pending,Confirmed,Preparing,Completed,Cancelled'
        ]);

        $appointment = Appointment::find($id);

        if (!$appointment) {
            return response()->json([
                'message' => 'Appointment not found.'
            ], 404);
        }

        $appointment->status = $validated['status'];
        $appointment->save();

        return response()->json([
            'message' => 'Appointment status updated successfully.',
            'data' => $appointment
        ]);
    }
}
