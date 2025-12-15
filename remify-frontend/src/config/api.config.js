/**
 * API Configuration
 * Centralized API endpoint management
 * Laravel backend running on http://localhost:8000/api
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export const API_ENDPOINTS = {
  events: `${API_BASE_URL}/events`,
  studyPlans: `${API_BASE_URL}/study-plans`,
  reminders: `${API_BASE_URL}/reminders`,
  auth: `${API_BASE_URL}/auth`,
};

export default {
  API_BASE_URL,
  API_ENDPOINTS,
};
