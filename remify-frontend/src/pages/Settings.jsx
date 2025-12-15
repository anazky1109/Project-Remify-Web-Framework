import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:8000/api/user/profile";

const getAxiosConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
    "Content-Type": "application/json",
  },
});

export default function Settings() {
  // STATE
  const { user } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [studyGoal, setStudyGoal] = useState("");
  const [notifications, setNotifications] = useState(true);
  const [studyReminder, setStudyReminder] = useState(true);
  const [reminderTime, setReminderTime] = useState("18:00");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Load user profile
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await axios.get(API, getAxiosConfig());
        if (res.data.success && res.data.user) {
          const userData = res.data.user;
          setName(userData.full_name || "");
          setEmail(userData.email || "");
          setPhone(userData.phone || "");
          setLocation(userData.location || "");
          setBio(userData.bio || "");
          setStudyGoal(userData.study_goal || "");
          setNotifications(userData.notifications !== false);
          setStudyReminder(userData.study_reminder !== false);
          setReminderTime(userData.reminder_time || "18:00");
        }
      } catch (err) {
        console.error("Failed to load profile:", err);
        showMessage("Failed to load profile", "error");
      } finally {
        setLoading(false);
      }
    };
    if (user) loadProfile();
  }, [user]);

  const showMessage = (msg, type) => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 4000);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user_data");
    setShowLogoutConfirm(false);
    navigate("/login");
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await axios.put(
        API,
        {
          full_name: name,
          email: email,
          phone: phone,
          location: location,
          bio: bio,
          study_goal: studyGoal,
          notifications: notifications,
          study_reminder: studyReminder,
          reminder_time: reminderTime,
        },
        getAxiosConfig()
      );

      if (res.data.success) {
        showMessage("✓ Settings saved successfully!", "success");
      } else {
        showMessage("Failed to save settings", "error");
      }
    } catch (err) {
      console.error("Save error:", err);
      showMessage(
        err.response?.data?.message || "Failed to save settings",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* --- BLUR BACKGROUND NOTIFICATION --- */}
      {message && (
        <>
          <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm z-40"></div>
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div
              className={`px-8 py-6 rounded-2xl shadow-2xl text-white font-semibold text-lg text-center max-w-md animate-pop ${
                messageType === "success"
                  ? "bg-green-500"
                  : "bg-red-500"
              }`}
            >
              {message}
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes pop {
          0% {
            transform: scale(0.8);
            opacity: 0;
          }
          50% {
            transform: scale(1.05);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-pop {
          animation: pop 0.3s ease-out;
        }
      `}</style>

      {/* --- LOGOUT CONFIRMATION MODAL --- */}
      {showLogoutConfirm && (
        <>
          <div 
            className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm z-40"
            onClick={() => setShowLogoutConfirm(false)}
          ></div>
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Logout?</h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to logout? Your data is saved and you can login again anytime.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 font-medium rounded-lg hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleLogout}
                  className="flex-1 px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      <div className="max-w-4xl mx-auto p-8 space-y-8">
        {/* --- HEADER --- */}
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-bold text-gray-900">Settings</h1>
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="px-6 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition"
          >
            Logout
          </button>
        </div>

        {/* --- PROFILE SECTION ---- */}
        <div className="bg-white p-8 rounded-2xl shadow-sm space-y-6">
          <h2 className="text-2xl font-semibold text-gray-900">Profile Information</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block font-semibold text-gray-700 mb-3">
                Full Name *
              </label>
              <input
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                placeholder="Your full name"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-3">
                Email Address *
              </label>
              <input
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-3">
                Phone Number
              </label>
              <input
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={loading}
                placeholder="+62 812 3456 7890"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-3">
                Location
              </label>
              <input
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                disabled={loading}
                placeholder="City, Country"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-3">
              Study Goal
            </label>
            <select
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              value={studyGoal}
              onChange={(e) => setStudyGoal(e.target.value)}
              disabled={loading}
            >
              <option value="">Select a goal</option>
              <option value="improve_grades">Improve Grades</option>
              <option value="pass_exam">Pass Exam</option>
              <option value="learn_new_skill">Learn New Skill</option>
              <option value="master_subject">Master Subject</option>
              <option value="consistent_learning">Consistent Learning</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-3">
              Bio
            </label>
            <textarea
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              disabled={loading}
              rows="4"
              placeholder="Tell us about yourself..."
            />
          </div>
        </div>

        {/* --- NOTIFICATIONS SECTION --- */}
        <div className="bg-white p-8 rounded-2xl shadow-sm space-y-6">
          <h2 className="text-2xl font-semibold text-gray-900">Notification Preferences</h2>

          {/* General notifications */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="font-semibold text-gray-900">Enable All Notifications</p>
              <p className="text-sm text-gray-600 mt-1">Get updates about your study progress</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={notifications}
                onChange={() => setNotifications(!notifications)}
              />
              <div className="w-12 h-7 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:bg-blue-600 transition-all"></div>
              <div className="absolute left-1 top-1 w-5 h-5 bg-white rounded-full transition-all peer-checked:translate-x-5"></div>
            </label>
          </div>

          {/* Study reminder toggle */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="font-semibold text-gray-900">Daily Study Reminder</p>
              <p className="text-sm text-gray-600 mt-1">Get a reminder to study every day</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={studyReminder}
                onChange={() => setStudyReminder(!studyReminder)}
              />
              <div className="w-12 h-7 bg-gray-300 rounded-full peer peer-checked:bg-blue-600 transition-all"></div>
              <div className="absolute left-1 top-1 w-5 h-5 bg-white rounded-full transition-all peer-checked:translate-x-5"></div>
            </label>
          </div>

          {/* Time picker */}
          {studyReminder && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <label className="block font-semibold text-gray-900 mb-3">
                What time should we remind you?
              </label>
              <input
                type="time"
                className="w-full md:w-48 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
              />
            </div>
          )}
        </div>

        {/* --- SAVE BUTTON ---- */}
        <div className="flex gap-4 justify-end">
          <button
            disabled={saving || loading}
            onClick={handleSave}
            className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {saving ? (
              <>
                <span className="inline-block animate-spin">⏳</span>
                Saving...
              </>
            ) : (
              "✓ Save Changes"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

