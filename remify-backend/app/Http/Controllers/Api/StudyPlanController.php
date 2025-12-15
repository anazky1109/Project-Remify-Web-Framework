<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StudyPlan;
use Illuminate\Http\Request;

class StudyPlanController extends Controller
{
    public function index(Request $request)
    {
        $plans = StudyPlan::where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($plans);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string',
            'description' => 'nullable|string',
            'subject' => 'nullable|string',
            'duration_hours' => 'nullable|integer',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
        ]);

        $plan = StudyPlan::create([
            'user_id' => $request->user()->id,
            ...$validated,
        ]);

        return response()->json($plan, 201);
    }

    public function update(Request $request, StudyPlan $studyPlan)
    {
        // Check ownership
        if ($studyPlan->user_id !== $request->user()->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'title' => 'nullable|string',
            'description' => 'nullable|string',
            'subject' => 'nullable|string',
            'duration_hours' => 'nullable|integer',
            'progress' => 'nullable|integer',
            'status' => 'nullable|string',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
        ]);

        $studyPlan->update($validated);

        return response()->json($studyPlan);
    }

    public function destroy(Request $request, StudyPlan $studyPlan)
    {
        // Check ownership
        if ($studyPlan->user_id !== $request->user()->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $studyPlan->delete();

        return response()->json(['success' => true, 'message' => 'Study plan deleted']);
    }
}
