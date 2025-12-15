import React from "react";

export default function StudySessionCard({ subject, time, topic }) {
  return (
    <div className="bg-white shadow-md rounded-xl p-4 flex flex-col gap-2">
      <h3 className="font-semibold text-lg">{subject}</h3>
      <p className="text-gray-500">{time}</p>
      <p className="text-gray-700">{topic}</p>

      <div className="flex justify-end">
        <button className="bg-blue-600 text-white px-3 py-2 rounded-lg">
          Start
        </button>
      </div>
    </div>
  );
}
