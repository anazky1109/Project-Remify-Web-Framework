import React from "react";
import { format } from "date-fns";

export default function EventFormModal({ open, onClose, onSave, initial }) {
  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const form = e.target;
    const title = form.title.value.trim();
    const date = form.date.value;
    const time = form.time.value || "00:00";
    const priority = form.priority.value;
    const description = form.description.value;
    if (!title || !date) return;

    onSave({
      title,
      date: format(new Date(date), "yyyy-MM-dd"),
      time,
      priority,
      description,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <form onSubmit={handleSubmit} className="bg-white rounded-xl w-full max-w-md p-6">
        <h3 className="text-lg font-semibold mb-4">
          {initial ? "Edit Event" : "Add Event"}
        </h3>

        <label className="block text-sm mb-1">Title</label>
        <input
          name="title"
          defaultValue={initial?.title || ""}
          className="w-full border rounded px-3 py-2 mb-3"
          required
        />

        <label className="block text-sm mb-1">Date</label>
        <input
          name="date"
          type="date"
          defaultValue={initial?.date || ""}
          className="w-full border rounded px-3 py-2 mb-3"
          required
        />

        <label className="block text-sm mb-1">Time</label>
        <input
          name="time"
          type="time"
          defaultValue={initial?.time || ""}
          className="w-full border rounded px-3 py-2 mb-3"
        />

        <label className="block text-sm mb-1">Priority</label>
        <select
          name="priority"
          defaultValue={initial?.priority || "medium"}
          className="w-full border rounded px-3 py-2 mb-3"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        <label className="block text-sm mb-1">Description</label>
        <textarea
          name="description"
          defaultValue={initial?.description || ""}
          className="w-full border rounded px-3 py-2 mb-4"
          rows={3}
        />

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded bg-gray-200">
            Cancel
          </button>
          <button type="submit" className="px-4 py-2 rounded bg-blue-600 text-white">
            Save
          </button>
        </div>
      </form>
    </div>
  );
}
