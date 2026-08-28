<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('service_id')->nullable()->constrained()->nullOnDelete();
            $table->string('order_ref', 32)->unique();
            $table->string('title');
            $table->string('title_bn')->nullable();
            $table->string('package');
            $table->string('package_bn')->nullable();
            $table->text('description');
            $table->text('description_bn')->nullable();
            $table->decimal('price', 12, 2)->default(0);
            $table->enum('status', [
                'pending', 'approved', 'in_progress', 'completed', 'cancelled',
            ])->default('pending');
            $table->enum('payment_status', ['unpaid', 'paid', 'partial'])->default('unpaid');
            $table->json('tracking_updates')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
