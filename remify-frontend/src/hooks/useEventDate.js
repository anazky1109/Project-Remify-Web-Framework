/**
 * Custom hook untuk event date operations
 * Handles safe date parsing dan filtering
 */
import { useMemo } from "react";
import { parseISO, format, isBefore } from "date-fns";

export function useEventDate() {
  const parseEventDate = (dateString) => {
    if (!dateString) return null;
    try {
      return typeof dateString === "string" ? parseISO(dateString) : dateString;
    } catch {
      console.warn(`Invalid date format: ${dateString}`);
      return null;
    }
  };

  const formatEventDate = (dateString, formatStr = "MMM d, yyyy") => {
    const parsed = parseEventDate(dateString);
    return parsed ? format(parsed, formatStr) : "Invalid date";
  };

  const getUpcomingEvents = (events, limit = 3) => {
    if (!Array.isArray(events)) return [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return events
      .filter((event) => {
        const eventDate = parseEventDate(event.date);
        return eventDate && !isBefore(eventDate, today);
      })
      .sort((a, b) => {
        const dateA = parseEventDate(a.date);
        const dateB = parseEventDate(b.date);
        return dateA && dateB ? dateA - dateB : 0;
      })
      .slice(0, limit);
  };

  return {
    parseEventDate,
    formatEventDate,
    getUpcomingEvents,
  };
}

export default useEventDate;
