<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('reminders', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('event_id')->nullable();
            $table->unsignedBigInteger('study_plan_id')->nullable();
            $table->string('title');
            $table->dateTime('reminder_time');
            $table->boolean('is_notified')->default(false);
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('event_id')->references('id')->on('events')->onDelete('cascade');
            $table->foreign('study_plan_id')->references('id')->on('study_plans')->onDelete('cascade');
            $table->index('user_id');
            $table->index('reminder_time');
        });
    }

    public function down()
    {
        Schema::dropIfExists('reminders');
    }
};
