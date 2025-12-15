// File: src/pages/StudyPlanPage.jsx
import React, { useState } from "react";

export default function StudyPlanPage() {
  const [plans, setPlans] = useState([
    { id: 1, subject: "Mathematics", hours: 2 },
    { id: 2, subject: "Physics", hours: 1 },
    { id: 3, subject: "English", hours: 1.5 },
  ]);

  const [newSubject, setNewSubject] = useState("");
  const [newHours, setNewHours] = useState("");

  const addPlan = () => {
    if (!newSubject || !newHours) return;

    setPlans([
      ...plans,
      {
        id: Date.now(),
        subject: newSubject,
        hours: parseFloat(newHours),
      },
    ]);

    setNewSubject("");
    setNewHours("");
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Study Planner</h1>

      <div className="bg-white p-5 rounded-xl shadow-md mb-6">
        <h2 className="text-xl font-semibold mb-3">Add Study Plan</h2>

        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Subject"
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            className="border rounded-lg p-2 flex-1"
          />

          <input
            type="number"
            placeholder="Hours"
            value={newHours}
            onChange={(e) => setNewHours(e.target.value)}
            className="border rounded-lg p-2 w-32"
          />

          <button
            onClick={addPlan}
            className="bg-blue-600 text-white px-4 rounded-lg hover:bg-blue-700"
          >
            Add
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="bg-white p-4 rounded-xl shadow border-l-4 border-blue-600"
          >
            <h3 className="text-xl font-semibold">{plan.subject}</h3>
            <p className="text-gray-600">{plan.hours} hours</p>
          </div>
        ))}
      </div>
    </div>
  );
}
