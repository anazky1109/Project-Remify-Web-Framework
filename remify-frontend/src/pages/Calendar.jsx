// File: src/pages/Calendar.jsx
import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addMonths, subMonths, isSameMonth, isSameDay, parseISO } from "date-fns";
import { useEvents } from "../context/EventContext";
import EventFormModal from "../components/EventFormModal";

/* -----------------------------
   Utilities
----------------------------- */
const dateKey = (d) => {
  if (!d) return "";
  if (typeof d === "string") {
    try {
      const parsed = parseISO(d);
      return format(parsed, "yyyy-MM-dd");
    } catch {
      return d;
    }
  }
  return format(d, "yyyy-MM-dd");
};

const uid = () => {
  try {
    return crypto.randomUUID();
  } catch {
    return Math.random().toString(36).slice(2, 9);
  }
};

/* -----------------------------
   Main Calendar Component
----------------------------- */
export default function Calendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filterText, setFilterText] = useState("");
  const [localEventsCache, setLocalEventsCache] = useState(null);

  const {
    events: ctxEvents = [],
    addEvent: ctxAddEvent,
    createEvent: ctxCreateEvent,
    editEvent: ctxEditEvent,
    updateEvent: ctxUpdateEvent,
    deleteEvent: ctxDeleteEvent,
    removeEvent: ctxRemoveEvent,
    reloadEvents: ctxReloadEvents,
  } = useEvents() || {};

  const mountedRef = useRef(true);
  useEffect(() => { mountedRef.current = true; return () => { mountedRef.current = false; }; }, []);
  useEffect(() => { setLocalEventsCache(Array.isArray(ctxEvents) ? ctxEvents : []); }, [ctxEvents]);

  /* -----------------------------
     CRUD wrappers
  ----------------------------- */
  const upsertEvent = useCallback(async (payload) => {
    try {
      if (typeof ctxAddEvent === "function") {
        await ctxAddEvent(payload);
      } else if (typeof ctxCreateEvent === "function") {
        await ctxCreateEvent(payload);
      } else {
        setLocalEventsCache((prev = []) => [...prev, { id: payload.id || uid(), ...payload }]);
      }
      if (typeof ctxReloadEvents === "function") await ctxReloadEvents();
    } catch (err) {
      console.error("upsertEvent error:", err);
      throw err;
    }
  }, [ctxAddEvent, ctxCreateEvent, ctxReloadEvents]);

  const updateEventFn = useCallback(async (id, payload) => {
    try {
      if (typeof ctxEditEvent === "function") await ctxEditEvent(id, payload);
      else if (typeof ctxUpdateEvent === "function") await ctxUpdateEvent(id, payload);
      else setLocalEventsCache((prev = []) => prev.map((e) => (String(e.id) === String(id) ? { ...e, ...payload } : e)));
      if (typeof ctxReloadEvents === "function") await ctxReloadEvents();
    } catch (err) { console.error("updateEvent error:", err); throw err; }
  }, [ctxEditEvent, ctxUpdateEvent, ctxReloadEvents]);

  const deleteEventFn = useCallback(async (id) => {
    try {
      if (typeof ctxRemoveEvent === "function") await ctxRemoveEvent(id);
      else if (typeof ctxDeleteEvent === "function") await ctxDeleteEvent(id);
      else setLocalEventsCache((prev = []) => prev.filter((e) => String(e.id) !== String(id)));
      if (typeof ctxReloadEvents === "function") await ctxReloadEvents();
    } catch (err) { console.error("deleteEvent error:", err); throw err; }
  }, [ctxRemoveEvent, ctxDeleteEvent, ctxReloadEvents]);

  const events = Array.isArray(ctxEvents) ? ctxEvents : localEventsCache || [];

  const eventsByDate = useMemo(() => {
    const map = {};
    (events || []).forEach((ev) => {
      const k = dateKey(ev.date);
      if (!map[k]) map[k] = [];
      map[k].push(ev);
    });
    Object.keys(map).forEach((k) => {
      map[k].sort((a, b) => {
        if (!a.time && !b.time) return 0;
        if (!a.time) return 1;
        if (!b.time) return -1;
        return String(a.time).localeCompare(String(b.time));
      });
    });
    return map;
  }, [events]);

  /* -----------------------------
     Modal handlers
  ----------------------------- */
  const handleOpenAdd = (date = selectedDate) => { setEditing(null); setSelectedDate(date || new Date()); setShowModal(true); };
  const handleOpenEdit = (ev) => { setEditing(ev); setSelectedDate(ev.date ? parseISO(ev.date) : new Date()); setShowModal(true); };

  const handleSave = async (payload) => {
    try {
      if (editing) await updateEventFn(editing.id, payload);
      else await upsertEvent(payload);
      setShowModal(false);
      setEditing(null);
    } catch (err) { console.error("handleSave error:", err); }
  };

  const handleDelete = async (ev) => {
    if (!ev || !ev.id) return;
    if (!window.confirm(`Delete "${ev.title}"?`)) return;
    await deleteEventFn(ev.id);
  };

  /* -----------------------------
     Calendar UI
  ----------------------------- */
  const header = () => (
    <div className="flex justify-between items-center mb-6">
      <div>
        <h2 className="text-3xl font-bold">{format(currentMonth, "MMMM yyyy")}</h2>
        <p className="text-sm text-gray-500">
          Click a date to view events or <span className="font-medium">+ Add Event</span>
        </p>
      </div>
      <div className="flex items-center gap-3">
        <button onClick={() => setCurrentMonth(subMonths(currentMonth,1))} className="px-3 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">←</button>
        <button onClick={() => setCurrentMonth(addMonths(currentMonth,1))} className="px-3 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">→</button>
        <button
          onClick={() => handleOpenAdd(selectedDate)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 relative z-50"
        >
          + Add Event
        </button>
      </div>
    </div>
  );

  const renderDays = () => {
    const days = [];
    const dateFormat = "EEE";
    const startDate = startOfWeek(currentMonth);
    for (let i=0;i<7;i++){
      days.push(<div key={i} className="text-center font-semibold text-gray-700" role="columnheader">{format(addDays(startDate,i), dateFormat)}</div>);
    }
    return <div className="grid grid-cols-7 mb-2">{days}</div>;
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

    const rows = [];
    let days = [];
    let day = startDate;

    while(day<=endDate){
      for(let i=0;i<7;i++){
        const cloneDay = new Date(day);
        const keyForDay = dateKey(cloneDay);
        const isOtherMonth = !isSameMonth(cloneDay, monthStart);
        const isSelected = isSameDay(cloneDay, selectedDate);
        const dayEvents = eventsByDate[keyForDay] || [];

        days.push(
          <div key={keyForDay+"-"+i} className={`border p-3 h-28 cursor-pointer flex flex-col rounded-xl transition
            ${isOtherMonth?"bg-gray-100 text-gray-400":"bg-white"}
            ${isSelected?"bg-blue-50 border-blue-400":""}`}
            onClick={()=>setSelectedDate(cloneDay)}
            onDoubleClick={()=>handleOpenAdd(cloneDay)}
            role="button"
            aria-pressed={isSelected}
            tabIndex={0}
            onKeyDown={(e)=>{ if(e.key==="Enter") setSelectedDate(cloneDay); if(e.key===" ") { e.preventDefault(); handleOpenAdd(cloneDay); } }}
          >
            <div className="flex justify-between items-start">
              <span className="font-semibold">{format(cloneDay,"d")}</span>
              {dayEvents.length>0 && <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full">{dayEvents.length}</span>}
            </div>
            <div className="mt-2 flex-1 overflow-hidden">
              {dayEvents.slice(0,3).map(ev=>(
                <div key={ev.id} className="text-sm truncate bg-blue-50 text-blue-700 px-2 py-1 rounded mb-1" title={`${ev.title}${ev.time?" • "+ev.time:""}`}>{ev.title}</div>
              ))}
            </div>
          </div>
        );

        day = addDays(day,1);
      }
      rows.push(<div key={"row-"+rows.length} className="grid grid-cols-7 gap-2 mb-2">{days}</div>);
      days=[];
    }
    return <div>{rows}</div>;
  };

  const eventSidebar = () => {
    const key = dateKey(selectedDate);
    const todayEvents = eventsByDate[key] || [];
    return (
      <div className="w-1/3 bg-white p-4 rounded-xl shadow-md h-fit">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xl font-semibold">{format(selectedDate,"MMMM d, yyyy")}</h3>
          <div className="flex gap-2">
            <button className="text-sm px-3 py-1 bg-gray-100 rounded hover:bg-gray-200" onClick={()=>handleOpenAdd(selectedDate)}>Add</button>
            <button className="text-sm px-3 py-1 bg-gray-100 rounded hover:bg-gray-200" onClick={()=>{ setSelectedDate(new Date()); setCurrentMonth(new Date()); }} title="Go to today">Today</button>
          </div>
        </div>

        <div className="mb-3">
          <input type="text" placeholder="Filter events..." value={filterText} onChange={(e)=>setFilterText(e.target.value)} className="w-full border px-3 py-2 rounded"/>
        </div>

        {todayEvents.length===0 ? <p className="text-gray-500">No events for this date.</p> :
        <div className="flex flex-col gap-2">
          {todayEvents.filter(ev=>String(ev.title).toLowerCase().includes(filterText.toLowerCase())).map(e=>(
            <div key={e.id} className="p-3 bg-blue-50 rounded-lg border border-blue-100 flex items-start justify-between">
              <div>
                <div className="font-semibold">{e.title}</div>
                <div className="text-sm text-blue-700">{e.time || "—"}</div>
                {e.description && <div className="text-xs text-gray-600 mt-1">{e.description}</div>}
              </div>
              <div className="flex flex-col gap-2 ml-4">
                <button className="text-sm px-3 py-1 bg-white border rounded hover:bg-gray-50" onClick={()=>handleOpenEdit(e)}>Edit</button>
                <button className="text-sm px-3 py-1 bg-red-500 text-white rounded hover:opacity-90" onClick={()=>handleDelete(e)}>Delete</button>
              </div>
            </div>
          ))}
        </div>}

        <div className="mt-4 text-xs text-gray-500">
          <div>Events this month: {(events||[]).filter(ev=>{try{return dateKey(ev.date).slice(0,7)===format(currentMonth,"yyyy-MM");}catch{return false;}}).length}</div>
          <div>Total events: {(events||[]).length}</div>
        </div>
      </div>
    );
  };

  useEffect(() => {
    const handler = (e) => {
      if(e.key==="ArrowLeft") setCurrentMonth(m=>subMonths(m,1));
      else if(e.key==="ArrowRight") setCurrentMonth(m=>addMonths(m,1));
      else if(e.key==="t"&&(e.ctrlKey||e.metaKey)){ e.preventDefault(); setCurrentMonth(new Date()); setSelectedDate(new Date()); }
    };
    window.addEventListener("keydown", handler);
    return ()=>window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className="p-6 flex gap-6 relative">
      <div className="w-2/3">{header()}{renderDays()}{renderCells()}</div>
      {eventSidebar()}
      <EventFormModal
        open={showModal}
        onClose={()=>{ setShowModal(false); setEditing(null); }}
        onSave={handleSave}
        initial={editing}
        defaultDate={selectedDate}
      />
    </div>
  );
}
