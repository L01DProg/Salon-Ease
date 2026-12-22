<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\AppointmentService;
use App\Models\Service;
use App\Models\ServiceArea;
use App\Models\StaffSchedule;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Carbon\Carbon;

class AppointmentController extends Controller
{
    public function availability(Request $request)
    {
        $data = $request->validate([
            'date' => 'required|date|after_or_equal:today',
            'duration' => 'required|integer|min:1',
            'booking_type' => 'required|in:In-Salon,Home-Service',
            'staff_id' => 'nullable|exists:users,id',
        ]);

        $duration = (int) $data['duration'];

        $buffer = $data['booking_type'] === 'Home-Service' ? 30 : 0;
        $buffer = (int) $buffer;

        $schedules = StaffSchedule::with('staff')
            ->whereDate('schedule_date', $data['date'])
            ->where('is_available', true)
            ->when(
                !empty($data['staff_id']),
                function ($query) use ($data) {
                    $query->where('staff_id', $data['staff_id']);
                }
            )
            ->get();

        $availableSlots = [];

        foreach ($schedules as $schedule) {

            $staff = $schedule->staff;

            if (
                !$staff ||
                $staff->role !== 'Staff' ||
                !$staff->is_active
            ) {
                continue;
            }

            $scheduleStart = Carbon::parse(
                $data['date'] . ' ' . $schedule->start_time
            );

            $scheduleEnd = Carbon::parse(
                $data['date'] . ' ' . $schedule->end_time
            );

            $appointments = Appointment::where('staff_id', $schedule->staff_id)
                ->whereDate('appointment_date', $data['date'])
                ->where('status', '!=', 'Cancelled')
                ->get();

            $currentTime = $scheduleStart->copy();

            while (
                $currentTime->copy()
                ->addMinutes($duration)
                ->lte($scheduleEnd)
            ) {
                $slotStart = $currentTime->copy();

                $slotEnd = $slotStart->copy()
                    ->addMinutes($duration);

                $requestedStart = $slotStart->copy()
                    ->subMinutes($buffer);

                $requestedEnd = $slotEnd->copy()
                    ->addMinutes($buffer);

                $isBooked = false;

                foreach ($appointments as $appointment) {

                    $bookedStart = Carbon::parse(
                        $data['date'] . ' ' . $appointment->start_time
                    )->subMinutes((int) ($appointment->travel_buffer ?? 0));

                    $bookedEnd = Carbon::parse(
                        $data['date'] . ' ' . $appointment->end_time
                    )->addMinutes((int) ($appointment->travel_buffer ?? 0));

                    if (
                        $requestedStart->lt($bookedEnd) &&
                        $requestedEnd->gt($bookedStart)
                    ) {
                        $isBooked = true;
                        break;
                    }
                }

                if (!$isBooked && $slotStart->gt(now())) {
                    $availableSlots[] = [
                        'staff_id' => $staff->id,
                        'staff_name' => $staff->name,
                        'start_time' => $slotStart->format('H:i'),
                        'time' => $slotStart->format('H:i'),
                        'end_time' => $slotEnd->format('H:i'),
                        'available' => true,
                    ];
                }

                $currentTime->addMinutes(30);
            }
        }

        usort($availableSlots, function ($a, $b) {
            return strcmp($a['start_time'], $b['start_time']);
        });

        return response()->json([
            'message' => count($availableSlots) > 0
                ? 'Available time slots retrieved successfully.'
                : 'No available time slots for this selection.',
            'available_slots' => $availableSlots,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'staff_id' => 'required|exists:users,id',
            'service_ids' => 'required|array|min:1',
            'service_ids.*' => 'required|exists:services,id',
            'appointment_date' => 'required|date|after_or_equal:today',
            'start_time' => 'required|date_format:H:i',
            'booking_type' => 'required|in:In-Salon,Home-Service',
            'service_area_id' => 'required_if:booking_type,Home-Service|nullable|exists:service_areas,id',
            'address' => 'required_if:booking_type,Home-Service|nullable|string',
            'notes' => 'nullable|string'
        ]);

        $staff = User::where('id', $data['staff_id'])
            ->where('role', 'Staff')
            ->where('is_active', true)
            ->first();

        if (!$staff) {
            throw ValidationException::withMessages([
                'staff_id' => 'Selected staff is unavailable.'
            ]);
        }

        $services = Service::whereIn('id', $data['service_ids'])
            ->where('is_active', true)
            ->get();

        if ($services->count() !== count(array_unique($data['service_ids']))) {
            throw ValidationException::withMessages([
                'service_ids' => 'One or more selected services are invalid.'
            ]);
        }

        $buffer = $data['booking_type'] === 'Home-Service' ? 30 : 0;
        $buffer = (int) $buffer;

        if ($data['booking_type'] === 'Home-Service') {
            $area = ServiceArea::where('id', $data['service_area_id'])
                ->where('is_active', true)
                ->first();

            if (!$area) {
                throw ValidationException::withMessages([
                    'service_area_id' => 'Home service is not available in this area.'
                ]);
            }
        }

        $duration = (int) $services->sum('duration');
        $totalPrice = $services->sum('price');

        $start = Carbon::parse(
            $data['appointment_date'] . ' ' . $data['start_time']
        );

        $end = $start->copy()->addMinutes($duration);

        if ($start->isPast()) {
            throw ValidationException::withMessages([
                'start_time' => 'Appointment time must be in the future.'
            ]);
        }

        return DB::transaction(function () use (
            $data,
            $services,
            $start,
            $end,
            $buffer,
            $duration,
            $totalPrice,
            $request
        ) {
            $schedule = StaffSchedule::where('staff_id', $data['staff_id'])
                ->whereDate('schedule_date', $data['appointment_date'])
                ->where('is_available', true)
                ->lockForUpdate()
                ->first();

            if (!$schedule) {
                throw ValidationException::withMessages([
                    'start_time' => 'Staff has no available schedule.'
                ]);
            }

            $scheduleStart = Carbon::parse(
                $data['appointment_date'] . ' ' . $schedule->start_time
            );

            $scheduleEnd = Carbon::parse(
                $data['appointment_date'] . ' ' . $schedule->end_time
            );

            if ($start->lt($scheduleStart) || $end->gt($scheduleEnd)) {
                throw ValidationException::withMessages([
                    'start_time' => 'Appointment is outside staff working hours.'
                ]);
            }

            $requestedStart = $start->copy()->subMinutes($buffer);
            $requestedEnd = $end->copy()->addMinutes($buffer);

            $appointments = Appointment::where('staff_id', $data['staff_id'])
                ->whereDate('appointment_date', $data['appointment_date'])
                ->where('status', '!=', 'Cancelled')
                ->get();

            foreach ($appointments as $existing) {

                $existingStart = Carbon::parse(
                    $data['appointment_date'] . ' ' . $existing->start_time
                )->subMinutes((int) ($existing->travel_buffer ?? 0));

                $existingEnd = Carbon::parse(
                    $data['appointment_date'] . ' ' . $existing->end_time
                )->addMinutes((int) ($existing->travel_buffer ?? 0));

                if (
                    $requestedStart->lt($existingEnd) &&
                    $requestedEnd->gt($existingStart)
                ) {
                    throw ValidationException::withMessages([
                        'start_time' => 'This time slot is already booked.'
                    ]);
                }
            }

            $appointment = Appointment::create([
                'customer_id' => $request->user()->id,
                'staff_id' => $data['staff_id'],
                'service_area_id' => $data['service_area_id'] ?? null,
                'appointment_date' => $data['appointment_date'],
                'start_time' => $start->format('H:i:s'),
                'end_time' => $end->format('H:i:s'),
                'booking_type' => $data['booking_type'],
                'address' => $data['address'] ?? null,
                'total_price' => $totalPrice,
                'travel_buffer' => $buffer,
                'status' => 'Pending',
                'notes' => $data['notes'] ?? null
            ]);

            foreach ($services as $service) {
                AppointmentService::create([
                    'appointment_id' => $appointment->id,
                    'service_id' => $service->id,
                    'duration' => $service->duration,
                    'price' => $service->price
                ]);
            }

            return response()->json([
                'message' => 'Appointment booked successfully.',
                'appointment' => $appointment->load([
                    'customer',
                    'staff',
                    'services.service'
                ])
            ], 201);
        }, 3);
    }

    public function myAppointments(Request $request)
    {
        $appointments = Appointment::with([
            'staff',
            'services.service',
            'serviceArea'
        ])
            ->where('customer_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json($appointments);
    }

    public function show(Request $request, $id)
    {
        $appointment = Appointment::with([
            'customer',
            'staff',
            'services.service',
            'serviceArea'
        ])->findOrFail($id);

        if (
            $request->user()->role === 'Customer' &&
            $appointment->customer_id !== $request->user()->id
        ) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 403);
        }

        if (
            $request->user()->role === 'Staff' &&
            $appointment->staff_id !== $request->user()->id
        ) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 403);
        }

        return response()->json($appointment);
    }

    public function cancel(Request $request, $id)
    {
        $appointment = Appointment::where('customer_id', $request->user()->id)
            ->findOrFail($id);

        if (in_array($appointment->status, ['Completed', 'Cancelled'])) {
            return response()->json([
                'message' => 'Appointment cannot be cancelled.'
            ], 422);
        }

        $appointmentTime = Carbon::parse(
            $appointment->appointment_date . ' ' . $appointment->start_time
        );

        if (now()->addHours(2)->gt($appointmentTime)) {
            return response()->json([
                'message' => 'Cancellation is only allowed at least 2 hours before the appointment.'
            ], 422);
        }

        $appointment->update([
            'status' => 'Cancelled'
        ]);

        return response()->json([
            'message' => 'Appointment cancelled successfully.'
        ]);
    }
}
