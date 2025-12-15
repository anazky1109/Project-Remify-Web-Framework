// File: src/components/TaskItem.jsx
import React from "react";

const getPriorityColor = (priority) => {
  const p = priority?.toLowerCase() || "medium";
  if (p === "high") return "bg-red-100 border-l-4 border-red-500";
  if (p === "low") return "bg-green-100 border-l-4 border-green-500";
  return "bg-yellow-100 border-l-4 border-yellow-500";
};

const getPriorityBadgeColor = (priority) => {
  const p = priority?.toLowerCase() || "medium";
  if (p === "high") return "bg-red-500";
  if (p === "low") return "bg-green-500";
  return "bg-yellow-500";
};

export default function TaskItem({ task }) {
  const completedClass = task.completed ? "opacity-60 line-through" : "";
  
  return (
    <div className={`p-4 rounded-xl border ${getPriorityColor(task.priority)} ${completedClass}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className={`font-semibold text-lg ${task.completed ? "text-gray-500" : ""}`}>
            {task.title}
          </h3>
          <p className="text-gray-600 text-sm mt-1">
            Date: <span className="font-medium">{task.date || "No date"}</span>
          </p>
          {task.description && (
            <p className="text-gray-500 mt-1 text-sm">{task.description}</p>
          )}
        </div>
        <span className={`${getPriorityBadgeColor(task.priority)} text-white text-xs px-3 py-1 rounded whitespace-nowrap ml-2`}>
          {task.priority?.toUpperCase() || "MEDIUM"}
        </span>
      </div>
      {task.completed && (
        <div className="mt-2 text-sm text-green-600 font-medium">✓ Completed</div>
      )}
    </div>
  );
}
