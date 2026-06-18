import { useState } from "react";
import { FiMessageSquare, FiSend, FiX } from "react-icons/fi";
import axios from "axios";

// Backend URL – expects VITE_BACKEND_URL in Vite .env (prefixed with VITE_)
const BACKEND_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [history, setHistory] = useState([]); // {role:'user'|'assistant', text:string}
  const [loading, setLoading] = useState(false);

  const toggle = () => setOpen((prev) => !prev);

  const sendMessage = async () => {
    if (!msg.trim()) return;
    const userMsg = msg.trim();
    setHistory((h) => [...h, { role: "user", text: userMsg }]);
    setMsg("");
    setLoading(true);
    try {
      const { data } = await axios.post(`${BACKEND_URL}/chatbot/ask`, { message: userMsg });
      const reply = data?.reply || "Sorry, I could not understand that.";
      setHistory((h) => [...h, { role: "assistant", text: reply }]);
    } catch (e) {
      console.error(e);
      setHistory((h) => [...h, { role: "assistant", text: "Oops! Something went wrong. Please try again later." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating chat button */}
      <button
        onClick={toggle}
        className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 shadow-lg hover:shadow-2xl transition-shadow"
        aria-label={open ? "Close chat" : "Open chat"}
      >
        {open ? <FiX size={24} className="text-white" /> : <FiMessageSquare size={24} className="text-white" />}
      </button>

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-24 right-6 z-40 w-80 max-h-[70vh] flex flex-col bg-white/90 backdrop-blur-md rounded-xl shadow-xl overflow-hidden">
          <div className="flex items-center justify-between p-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
            <h3 className="text-lg font-medium">Labour Hiring FAQ</h3>
            <button onClick={toggle} className="hover:opacity-80">
              <FiX size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {history.length === 0 && (
              <p className="text-gray-500 text-sm text-center">Ask me anything about the platform ✨</p>
            )}
            {history.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}> 
                <div className={`max-w-[80%] px-3 py-2 rounded-lg text-sm ${m.role === "user" ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-800"}`}> 
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="px-3 py-2 rounded-lg bg-gray-100 text-gray-800 text-sm animate-pulse">Thinking...</div>
              </div>
            )}
          </div>
          <div className="p-3 border-t border-gray-200 bg-white">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                placeholder="Type a question…"
                className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !msg.trim()}
                className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
              >
                <FiSend size={18} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
