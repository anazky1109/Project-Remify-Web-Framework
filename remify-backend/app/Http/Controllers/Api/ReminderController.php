<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Reminder;
use Illuminate\Http\Request;

class ReminderController extends Controller
{
    public function index(Request $request)
    {
        $reminders = Reminder::where('user_id', $request->user()->id)
            ->orderBy('reminder_time', 'desc')
            ->get();

        return response()->json($reminders);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string',
            'reminder_time' => 'required|date_format:Y-m-d H:i',
            'event_id' => 'nullable|exists:events,id',
            'study_plan_id' => 'nullable|exists:study_plans,id',
        ]);

        $reminder = Reminder::create([
            'user_id' => $request->user()->id,
            ...$validated,
        ]);

        return response()->json($reminder, 201);
    }

    public function update(Request $request, Reminder $reminder)
    {
        // Check ownership
        if ($reminder->user_id !== $request->user()->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'title' => 'nullable|string',
            'reminder_time' => 'nullable|date_format:Y-m-d H:i',
            'is_notified' => 'nullable|boolean',
        ]);

        $reminder->update($validated);

        return response()->json($reminder);
    }

    public function destroy(Request $request, Reminder $reminder)
    {
        // Check ownership
        if ($reminder->user_id !== $request->user()->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $reminder->delete();

        return response()->json(['success' => true, 'message' => 'Reminder deleted']);
    }
}
