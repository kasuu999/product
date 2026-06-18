/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [socketInstance, setSocketInstance] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      if (socketInstance) {
        socketInstance.disconnect();
        setSocketInstance(null);
      }
      return;
    }

    // Backend chal raha hai tabhi connect karo
    const socketUrl = import.meta.env.VITE_SOCKET_URL || "/";
    const socket = io(socketUrl, {
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: 3,
      reconnectionDelay: 3000,
      timeout: 5000,
    });

    socket.on("connect", () => {
      console.log("Socket connected");
      socket.emit("join", user._id);
    });

    socket.on("connect_error", () => {
      // Silently fail — no console spam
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
      toast(data.message || "New notification", {
        icon: "🔔",
        duration: 5000,
      });
    });

    socket.on("application_accepted", (data) => {
      toast.success(`Application accepted: ${data.jobTitle || ""}`, {
        duration: 6000,
      });
      setNotifications((prev) => [
        {
          id: Date.now(),
          type: "accepted",
          message: `Your application for "${data.jobTitle}" was accepted!`,
          read: false,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setUnreadCount((prev) => prev + 1);
    });

    socket.on("application_rejected", (data) => {
      toast.error(`Application rejected: ${data.jobTitle || ""}`, {
        duration: 6000,
      });
      setNotifications((prev) => [
        {
          id: Date.now(),
          type: "rejected",
          message: `Your application for "${data.jobTitle}" was rejected.`,
          read: false,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setUnreadCount((prev) => prev + 1);
    });

    setSocketInstance(socket);

    return () => {
      socket.disconnect();
      setSocketInstance(null);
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
      value={{ socket: socketInstance, notifications, unreadCount, markAllRead, markRead }}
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