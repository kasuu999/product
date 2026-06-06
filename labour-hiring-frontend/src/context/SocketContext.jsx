import { createContext, useContext, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";
 
const SocketContext = createContext(null);
 
export function SocketProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const socketRef = useRef(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
 
  useEffect(() => {
    if (!isAuthenticated || !user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }
 
    const socket = io(import.meta.env.VITE_SOCKET_URL, {
      auth: { token: localStorage.getItem("accessToken") },
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });
 
    socket.on("connect", () => {
      socket.emit("join", user._id);
    });
 
    socket.on("notification", (data) => {
      const notification = {
        id: Date.now(),
        ...data,
        read: false,
        createdAt: new Date().toISOString(),
      };
 
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
 
      // Show toast
      toast(data.message || "You have a new notification", {
        icon: data.type === "accepted" ? "✅" : data.type === "rejected" ? "❌" : "🔔",
        duration: 5000,
      });
    });
 
    socket.on("application_accepted", (data) => {
      toast.success(`Application accepted for: ${data.jobTitle || "a job"}`, {
        duration: 6000,
      });
      const notification = {
        id: Date.now(),
        type: "accepted",
        message: `Your application for "${data.jobTitle}" was accepted!`,
        read: false,
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });
 
    socket.on("application_rejected", (data) => {
      toast.error(`Application rejected for: ${data.jobTitle || "a job"}`, {
        duration: 6000,
      });
      const notification = {
        id: Date.now(),
        type: "rejected",
        message: `Your application for "${data.jobTitle}" was rejected.`,
        read: false,
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });
 
    socket.on("disconnect", () => {
      console.log("Socket disconnected");
    });
 
    socketRef.current = socket;
 
    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [isAuthenticated, user]);
 
  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };
 
  const markRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };
 
  return (
    <SocketContext.Provider
      value={{
        socket: socketRef.current,
        notifications,
        unreadCount,
        markAllRead,
        markRead,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}
 
export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error("useSocket must be used within SocketProvider");
  return ctx;
}
 