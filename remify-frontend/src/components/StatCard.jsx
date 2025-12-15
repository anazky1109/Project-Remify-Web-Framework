import React from "react";
export default function StatCard({ icon, title, value }) {
  return (
    <div className="bg-white shadow rounded-xl p-5 flex items-center gap-4">
      <div className="text-blue-600 text-3xl">
        {icon}
      </div>
      <div>
        <p className="text-gray-600 text-sm">{title}</p>
        <h3 className="text-xl font-bold">{value}</h3>
      </div>
    </div>
  );
}
