import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { API_ENDPOINTS } from "../config/api.config";
import authService from "../services/authService";

const EventContext = createContext();
export const useEvents = () => {
  const context = useContext(EventContext);
  if (!context) {
    throw new Error("useEvents must be used within EventProvider");
  }
  return context;
};

// API endpoint from centralized config
const API = API_ENDPOINTS.events;

// Helper to get axios config with Sanctum token
const getAxiosConfig = () => {
  const token = authService.getToken();
  return {
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };
};

export function EventProvider({ children }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalEvents: 0,
    completedEvents: 0,
    upcomingEvents: 0,
  });

  // Update stats based on events
  const updateStats = (eventList) => {
    const total = eventList.length;
    const completed = eventList.filter((e) => e.completed).length;
    const upcoming = total - completed;
    setStats({
      totalEvents: total,
      completedEvents: completed,
      upcomingEvents: upcoming,
    });
  };

  // Fetch all events
  const fetchEvents = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(API, getAxiosConfig());
      const eventList = Array.isArray(res.data) ? res.data : [];
      setEvents(eventList);
      updateStats(eventList);
    } catch (err) {
      setError(err.message || "Failed to fetch events");
      console.error("Failed fetching events:", err);
      setEvents([]);
      updateStats([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Create event
  const createEvent = async (payload) => {
    try {
      const res = await axios.post(API, payload, getAxiosConfig());
      const eventData = res.data.event || res.data;
      const newEvents = [...events, eventData];
      setEvents(newEvents);
      updateStats(newEvents);
      return eventData;
    } catch (err) {
      const errorMsg = err.message || "Failed to create event";
      setError(errorMsg);
      console.error("createEvent error:", err);
      throw err;
    }
  };

  // Update event
  const updateEvent = async (id, payload) => {
    try {
      const res = await axios.put(`${API}/${id}`, payload, getAxiosConfig());
      const eventData = res.data.event || res.data;
      const newEvents = events.map((ev) => (ev.id === id ? eventData : ev));
      setEvents(newEvents);
      updateStats(newEvents);
      return eventData;
    } catch (err) {
      const errorMsg = err.message || "Failed to update event";
      setError(errorMsg);
      console.error("updateEvent error:", err);
      throw err;
    }
  };

  // Delete event
  const deleteEvent = async (id) => {
    try {
      await axios.delete(`${API}/${id}`, getAxiosConfig());
      const newEvents = events.filter((ev) => ev.id !== id);
      setEvents(newEvents);
      updateStats(newEvents);
    } catch (err) {
      const errorMsg = err.message || "Failed to delete event";
      setError(errorMsg);
      console.error("deleteEvent error:", err);
      throw err;
    }
  };

  return (
    <EventContext.Provider
      value={{
        events,
        loading,
        error,
        stats,
        createEvent,
        updateEvent,
        deleteEvent,
        fetchEvents,
      }}
    >
      {children}
    </EventContext.Provider>
  );
}

export default EventContext;
