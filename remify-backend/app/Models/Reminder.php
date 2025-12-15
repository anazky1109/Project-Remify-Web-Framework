<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Reminder extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'event_id',
        'study_plan_id',
        'title',
        'reminder_time',
        'is_notified',
    ];

    protected $casts = [
        'reminder_time' => 'datetime',
        'is_notified' => 'boolean',
    ];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function event()
    {
        return $this->belongsTo(Event::class);
    }

    public function studyPlan()
    {
        return $this->belongsTo(StudyPlan::class);
    }
}
