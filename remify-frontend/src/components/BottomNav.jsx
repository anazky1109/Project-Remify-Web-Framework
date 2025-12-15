import { NavLink } from "react-router-dom";
import React from "react";
import { Home, Calendar, MessageCircle, BarChart2, Settings } from "lucide-react";


export default function BottomNav() {
return (
<nav className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-white rounded-full shadow-lg px-4 py-2 flex gap-4 md:hidden">
<NavLink to="/" className="p-2">
<Home className="w-6 h-6" />
</NavLink>
<NavLink to="/planner" className="p-2">
<Calendar className="w-6 h-6" />
</NavLink>
<NavLink to="/ai" className="p-2">
<MessageCircle className="w-6 h-6" />
</NavLink>
<NavLink to="/productivity" className="p-2">
<BarChart2 className="w-6 h-6" />
</NavLink>
<NavLink to="/settings" className="p-2">
<Settings className="w-6 h-6" />
</NavLink>
</nav>
);
}