<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\Request;

class EventController extends Controller
{
    public function index(Request $request)
    {
        // For demo, return sample events if no user authenticated
        $userId = $request->user()?->id ?? 1;
        
        $events = Event::where('user_id', $userId)
            ->orderBy('date', 'desc')
            ->orderBy('time', 'desc')
            ->get();

        return response()->json($events);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string',
            'date' => 'required|date',
            'time' => 'nullable|date_format:H:i',
            'priority' => 'nullable|in:low,medium,high',
            'description' => 'nullable|string',
        ]);

        $event = Event::create([
            'user_id' => $request->user()->id,
            'title' => $validated['title'],
            'date' => $validated['date'],
            'time' => $validated['time'] ?? '00:00',
            'priority' => $validated['priority'] ?? 'medium',
            'description' => $validated['description'] ?? '',
        ]);

        return response()->json($event, 201);
    }

    public function update(Request $request, Event $event)
    {
        // Check ownership
        if ($event->user_id !== $request->user()->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'title' => 'nullable|string',
            'date' => 'nullable|date',
            'time' => 'nullable|date_format:H:i',
            'priority' => 'nullable|in:low,medium,high',
            'description' => 'nullable|string',
            'completed' => 'nullable|boolean',
        ]);

        $event->update($validated);

        return response()->json($event);
    }

    public function destroy(Request $request, Event $event)
    {
        // Check ownership
        if ($event->user_id !== $request->user()->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $event->delete();

        return response()->json(['success' => true, 'message' => 'Event deleted']);
    }
}
