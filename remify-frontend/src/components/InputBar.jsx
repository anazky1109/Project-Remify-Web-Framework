import React from "react";
import { useState } from "react";


export default function InputBar({ onSend }) {
const [value, setValue] = useState("");
return (
<div className="mt-4 flex gap-3">
<input
value={value}
onChange={(e) => setValue(e.target.value)}
className="flex-1 border rounded-full px-4 py-2"
placeholder="Ask RemiAI..."
/>
<button
onClick={() => {
if (value.trim()) {
onSend(value.trim());
setValue("");
}
}}
className="bg-blue-600 text-white px-4 py-2 rounded-full"
>
Send
</button>
</div>
);
}