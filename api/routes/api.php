
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\StaffController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\ServiceAreController;

Route::prefix('v1')->group(function () {

    // LOGIN AND REGISTER
    Route::post('/register', [UserController::class, 'register']);
    Route::post('/login', [UserController::class, 'login']);

    // SERVICES
    Route::get('/services', [ServiceController::class, 'index']);
    Route::get('/service-areas', [ServiceAreController::class, 'index']);

    Route::middleware('auth:sanctum')->group(function () {

        // USER
        Route::get('/profile', [UserController::class, 'profile']);
        Route::post('/logout', [UserController::class, 'logout']);

        // STAFF
        Route::get('/staff', [StaffController::class, 'index']);
        Route::get('/staff/{id}/availability', [StaffController::class, 'availability']);

        // APPOINTMENT AVAILABILITY
        Route::get('/availability', [AppointmentController::class, 'availability']);

        // CUSTOMER APPOINTMENTS
        Route::post('/appointments', [AppointmentController::class, 'store']);
        Route::get('/my-appointments', [AppointmentController::class, 'myAppointments']);
        Route::get('/appointments/{id}', [AppointmentController::class, 'show']);
        Route::put('/appointments/{id}/cancel', [AppointmentController::class, 'cancel']);
        Route::put('/appointments/{id}/reschedule', [AppointmentController::class, 'reschedule']);



        // ADMIN
        Route::middleware('role:Admin')->prefix('admin')->group(function () {

            Route::get('/appointments', [AdminController::class, 'appointments']);
            Route::put('/appointments/{id}/status', [AdminController::class, 'updateAppointmentStatus']);
            Route::get('/availability', [AppointmentController::class, 'availability']);

            Route::get('/customers', [AdminController::class, 'customers']);

            Route::get('/staff', [AdminController::class, 'staff']);
            Route::post('/staff', [AdminController::class, 'storeStaff']);


            Route::apiResource('/services', ServiceController::class);

            // MANAGE STAFF SCHEDULES
            Route::post('/schedules', [StaffController::class, 'storeSchedule']);
            Route::get('/schedules', [StaffController::class, 'schedules']);
            Route::put('/schedules/{id}', [StaffController::class, 'updateSchedule']);
        });

        // STAFF DASHBOARD
        Route::middleware('role:Staff')->prefix('staff')->group(function () {

            Route::get('/appointments', [StaffController::class, 'appointments']);
            Route::put('/appointments/{id}/status', [StaffController::class, 'updateStatus']);
            Route::get('/{id}/availability', [StaffController::class, 'availability']);
        });
    });
});
