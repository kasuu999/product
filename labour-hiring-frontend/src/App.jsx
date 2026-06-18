import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { SocketProvider } from "./context/SocketContext";
import AppRoutes from "./routes/AppRoutes";
import ErrorBoundary from "./components/common/ErrorBoundary";
import ChatWidget from "./components/common/ChatWidget";
export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <SocketProvider>
            <AppRoutes />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: "#1e293b",
                  color: "#f1f5f9",
                  fontSize: "13px",
                  fontFamily: "'DM Sans', sans-serif",
                  borderRadius: "10px",
                  padding: "10px 14px",
                  boxShadow: "0 10px 25px -5px rgba(0,0,0,0.25)",
                },
                success: {
                  iconTheme: { primary: "#10b981", secondary: "#f1f5f9" },
                },
                error: {
                  iconTheme: { primary: "#ef4444", secondary: "#f1f5f9" },
                },
              }}
            />
          </SocketProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}