// File: src/components/Sidebar.jsx
import React from "react";
import { NavLink } from "react-router-dom";
import {
  FiHome,
  FiCalendar,
  FiCheckCircle,
  FiBookOpen,
  FiBarChart2,
  FiSettings,
  FiMessageCircle,
} from "react-icons/fi";

export default function Sidebar() {
  const menu = [
    { name: "Dashboard", icon: <FiHome />, path: "/" },
    { name: "Calendar", icon: <FiCalendar />, path: "/calendar" },
    { name: "Tasks", icon: <FiCheckCircle />, path: "/tasks" },
    { name: "Study Plan", icon: <FiBookOpen />, path: "/studyplan" },
    { name: "Productivity", icon: <FiBarChart2 />, path: "/productivity" },
    { name: "Settings", icon: <FiSettings />, path: "/settings" },

    // FIX path AI Chat
    { name: "AI Chat", icon: <FiMessageCircle />, path: "/chat" },
  ];

  return (
    <div className="w-64 h-screen fixed left-0 top-0 bg-blue-600 text-white shadow-xl p-6 flex flex-col hidden md:flex">
      <h1 className="text-2xl font-bold mb-10">Remify</h1>

      <div className="flex flex-col gap-4">
        {menu.map((item, i) => (
          <NavLink
            to={item.path}
            key={i}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition ${
                isActive ? "bg-blue-800" : "hover:bg-blue-500"
              }`
            }
          >
            <span className="text-xl">{item.icon}</span>
            <span>{item.name}</span>
          </NavLink>
        ))}
      </div>

      <div className="mt-auto text-sm opacity-70">
        © 2025 Remify
      </div>
    </div>
  );
}
