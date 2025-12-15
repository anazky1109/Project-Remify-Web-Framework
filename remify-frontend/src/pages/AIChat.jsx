import React from "react";
import { useState } from "react";
import { FaPaperPlane } from "react-icons/fa";

export default function AIChat() {
  const [messages, setMessages] = useState([
    { sender: "ai", text: "Hello! How can I assist you today? 😊" }
  ]);
  const [input, setInput] = useState("");

  const sendMessage = () => {
    if (!input.trim()) return;

    // Push user chat
    const userMsg = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);

    // Dummy AI reply
    setTimeout(() => {
      const aiReply = { sender: "ai", text: "Thanks for your message!" };
      setMessages((prev) => [...prev, aiReply]);
    }, 500);

    setInput("");
  };

  return (
    <div className="w-full h-full flex flex-col p-6">
      <h1 className="text-3xl font-bold mb-4">AI Assistant</h1>

      {/* Chat box */}
      <div className="flex-1 bg-white rounded-xl shadow p-4 overflow-y-auto border">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`my-2 flex ${
              msg.sender === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`px-4 py-2 rounded-xl max-w-xs ${
                msg.sender === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-800"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="mt-4 flex items-center gap-2">
        <input
          className="flex-1 border rounded-xl px-4 py-3"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask something..."
        />
        <button
          onClick={sendMessage}
          className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 transition"
        >
          <FaPaperPlane size={18} />
        </button>
      </div>
    </div>
  );
}
