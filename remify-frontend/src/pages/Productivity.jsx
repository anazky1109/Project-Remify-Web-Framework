import React, { useMemo } from "react";
import { useEvents } from "../context/EventContext";
import StatCard from "../components/StatCard";
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from "recharts";


export default function Productivity(){
const { events } = useEvents();


// derive weekly hours & total
const sessions = events.map(e => ({ ...e, hours: Number((e.duration || '1').replace('h','')) || 1 }));


const totalHours = sessions.reduce((s, x) => s + (x.hours || 0), 0);


// build a simple weekly trend by date (group by weekday)
const weeklyTrend = useMemo(() => {
const map = {};
for(let i=0;i<7;i++) map[i]=0;
sessions.forEach(s=>{
const d = new Date(s.date).getDay();
map[d] += s.hours || 1;
});
return Object.keys(map).map(k=>({ day: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][k], hours: Math.round(map[k]*10)/10 }));
}, [sessions]);


const dayStreak = 5; // placeholder
const completed = events.filter(e=>e.completed).length;


return (
<div className="w-full px-6 py-6 max-w-6xl mx-auto">
<h1 className="text-3xl font-bold mb-6">Productivity</h1>


<div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
<StatCard title="Total Hours" value={`${totalHours}h`} />
<StatCard title="Day Streak" value={`${dayStreak}d`} />
<StatCard title="Completed" value={`${completed}`} subtitle="tasks" />
</div>


<div className="bg-white p-6 rounded-2xl shadow-sm">
<h3 className="text-lg font-semibold mb-3">Weekly Study Hours</h3>
<div className="h-64">
<ResponsiveContainer>
<BarChart data={weeklyTrend}>
<XAxis dataKey="day" />
<Tooltip />
<Bar dataKey="hours" fill="#3b82f6" />
</BarChart>
</ResponsiveContainer>
</div>
</div>
</div>
);
}