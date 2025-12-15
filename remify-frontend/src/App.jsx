import React from "react"; 
import { Routes, Route, useNavigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";

import Dashboard from "./pages/Dashboard";
import Calendar from "./pages/Calendar";
import Tasks from "./pages/Tasks";
import StudyPlan from "./pages/StudyPlanPage";
import Productivity from "./pages/Productivity";
import Settings from "./pages/Settings";
import AIChat from "./pages/AIChat";
import Login from "./pages/Login";
import Register from "./pages/Register";

import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <Routes>

      {/* Login & Register (tanpa sidebar) */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Semua halaman setelah login */}
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <div className="flex bg-gray-100 min-h-screen">
              <Sidebar />
              <div className="flex-1 p-10 md:ml-64">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/calendar" element={<Calendar />} />
                  <Route path="/tasks" element={<Tasks />} />
                  <Route path="/studyplan" element={<StudyPlan />} />
                  <Route path="/productivity" element={<Productivity />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/chat" element={<AIChat />} />
                </Routes>
              </div>
            </div>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
