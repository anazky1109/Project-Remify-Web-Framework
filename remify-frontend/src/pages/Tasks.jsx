// File: src/pages/Tasks.jsx
import React, { useState } from "react";
import { useEvents } from "../context/EventContext";
import TaskItem from "../components/TaskItem";

export default function Tasks() {
  const { events, updateEvent } = useEvents();
  const [selectedTask, setSelectedTask] = useState(null);
  const [editData, setEditData] = useState({});
  const [saving, setSaving] = useState(false);

  const taskList = Array.isArray(events)
    ? events
    : Object.entries(events).flatMap(([date, items]) =>
        items.map((item) => ({
          ...item,
          date,
        }))
      );

  const handleTaskClick = (task) => {
    setSelectedTask(task);
    setEditData({
      priority: task.priority || "medium",
      completed: task.completed || false,
    });
  };

  const handleSave = async () => {
    if (!selectedTask) return;
    setSaving(true);
    try {
      await updateEvent(selectedTask.id, editData);
      setSelectedTask(null);
    } catch (err) {
      console.error("Failed to update event:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-10">
      <h1 className="text-3xl font-bold mb-6">Your Tasks</h1>

      {taskList.length === 0 ? (
        <p className="text-gray-500">No tasks yet. Add one from Calendar!</p>
      ) : (
        <div className="space-y-4">
          {taskList.map((task) => (
            <div
              key={task.id || task.title}
              onClick={() => handleTaskClick(task)}
              className="cursor-pointer"
            >
              <TaskItem task={task} />
            </div>
          ))}
        </div>
      )}

      {/* Modal Detail Event */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">{selectedTask.title}</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Description
                </label>
                <p className="text-gray-600 bg-gray-50 p-3 rounded">
                  {selectedTask.description || "No description"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Date
                  </label>
                  <p className="text-gray-600 bg-gray-50 p-2 rounded text-sm">
                    {selectedTask.date}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Time
                  </label>
                  <p className="text-gray-600 bg-gray-50 p-2 rounded text-sm">
                    {selectedTask.time || "No time"}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Priority
                </label>
                <select
                  className="w-full px-4 py-2 border rounded-lg focus:outline-blue-500"
                  value={editData.priority}
                  onChange={(e) =>
                    setEditData({ ...editData, priority: e.target.value })
                  }
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
                <span className="font-semibold text-gray-700">Completed</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={editData.completed}
                    onChange={(e) =>
                      setEditData({ ...editData, completed: e.target.checked })
                    }
                  />
                  <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-blue-600 transition-all"></div>
                  <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-all peer-checked:translate-x-5"></div>
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setSelectedTask(null)}
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
