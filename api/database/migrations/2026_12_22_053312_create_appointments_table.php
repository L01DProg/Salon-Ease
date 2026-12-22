<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('appointments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('customer_id')
                ->constrained('users')
                ->cascadeOnDelete();

            $table->foreignId('staff_id')
                ->constrained('users')
                ->cascadeOnDelete();

            $table->foreignId('service_area_id')
                ->nullable()
                ->constrained('service_areas')
                ->nullOnDelete();

            $table->date('appointment_date');
            $table->time('start_time');
            $table->time('end_time');

            $table->enum('booking_type', ['In-Salon', 'Home-Service']);

            $table->string('address')->nullable();

            $table->decimal('total_price', 10, 2)->default(0);

            $table->unsignedInteger('travel_buffer')->default(0);

            $table->enum('status', [
                'Pending',
                'Confirmed',
                'Preparing',
                'Completed',
                'Cancelled'
            ])->default('Pending');

            $table->text('notes')->nullable();

            $table->timestamps();

            $table->index(['staff_id', 'appointment_date', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};
