import React, { useMemo } from "react";
import { useEvents } from "../context/EventContext";
import useEventDate from "../hooks/useEventDate";
import StatCard from "../components/StatCard";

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

export default function Dashboard(){
const { events, stats } = useEvents();
const { getUpcomingEvents, formatEventDate } = useEventDate();

// Get upcoming incomplete events, sort by priority (high > medium > low)
const upcoming = useMemo(() => {
  const filtered = events.filter((e) => !e.completed);
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  return filtered.sort((a, b) => {
    const aPriority = priorityOrder[a.priority?.toLowerCase()] ?? 1;
    const bPriority = priorityOrder[b.priority?.toLowerCase()] ?? 1;
    return aPriority - bPriority;
  }).slice(0, 3);
}, [events]);

return (
<div className="w-full px-6 py-6 max-w-6xl mx-auto">
<h1 className="text-3xl font-bold mb-6">Welcome back</h1>

<div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
<StatCard title="Events" value={`${stats.upcomingEvents}`} />
<StatCard title="Next" value={upcoming[0] ? formatEventDate(upcoming[0].date, 'MMM d') : '—'} />
<StatCard title="Completed" value={`${stats.completedEvents}`} />
</div>

<div className="bg-white p-6 rounded-2xl shadow-sm">
<h3 className="text-lg font-semibold mb-3">Upcoming</h3>
<div className="space-y-3">
{upcoming.length===0 && <p className="text-gray-500">No upcoming events.</p>}
{upcoming.map(ev=> (
<div key={ev.id} className={`p-4 border rounded ${getPriorityColor(ev.priority)} flex items-start justify-between`}>
<div className="flex-1">
<div className="font-semibold flex items-center gap-2">
{ev.title || 'Untitled'}
<span className={`${getPriorityBadgeColor(ev.priority)} text-white text-xs px-2 py-1 rounded`}>
{ev.priority?.toUpperCase() || 'MEDIUM'}
</span>
</div>
<div className="text-sm text-gray-600 mt-1">{formatEventDate(ev.date, 'MMMM d, yyyy')} • {ev.time || 'No time'}</div>
</div>
</div>
))}
</div>
</div>
</div>
);
}