import React from "react";


export default function TaskFilter({ filter, setFilter }) {
return (
<div className="flex gap-2">
<button onClick={() => setFilter('all')} className={`px-3 py-2 rounded ${filter==='all'?'bg-blue-600 text-white':'bg-white border'}`}>All</button>
<button onClick={() => setFilter('upcoming')} className={`px-3 py-2 rounded ${filter==='upcoming'?'bg-blue-600 text-white':'bg-white border'}`}>Upcoming</button>
<button onClick={() => setFilter('completed')} className={`px-3 py-2 rounded ${filter==='completed'?'bg-blue-600 text-white':'bg-white border'}`}>Completed</button>
</div>
);
}

