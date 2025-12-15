import React from "react";
export function ChatBubble({ who = "ai", text }) {
const isAi = who === "ai";
return (
<div className={`flex ${isAi ? "justify-start" : "justify-end"} mb-3`}>
<div className={`max-w-[70%] p-3 rounded-2xl ${isAi ? "bg-white" : "bg-blue-600 text-white"}`}>
{text}
</div>
</div>
);
}