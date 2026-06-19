/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useReducer, useCallback } from "react";
import { authService } from "../services/authService";

const AuthContext = createContext(null);

const normalizeUser = (user) => ({
  ...user,
  name: user?.fullName || user?.name || "",
});

const initialState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  loading: true,
};

function authReducer(state, action) {
  switch (action.type) {
    case "SET_AUTH":
      return {
        ...state,
        user: action.payload.user,
        accessToken: action.payload.accessToken,
        isAuthenticated: true,
        loading: false,
      };
    case "LOGOUT":
      return { ...initialState, loading: false };
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "UPDATE_USER":
      return { ...state, user: { ...state.user, ...action.payload } };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Hydrate from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    const userStr = localStorage.getItem("user");
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        dispatch({ type: "SET_AUTH", payload: { user: normalizeUser(user), accessToken: token } });
      } catch {
        localStorage.clear();
        dispatch({ type: "LOGOUT" });
      }
    } else {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    
    // Backend refreshToken cookie me set karta hai, body me nahi
    // accessToken aur user body me aate hain
    const { accessToken, user } = data;
    const normalizedUser = normalizeUser(user);

    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("user", JSON.stringify(normalizedUser));

    dispatch({ type: "SET_AUTH", payload: { user: normalizedUser, accessToken } });
    return normalizedUser;
  }, []);

  const register = useCallback(async (formData) => {
    const data = await authService.register(formData);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // silent
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
      dispatch({ type: "LOGOUT" });
    }
  }, []);

  const updateUser = useCallback((updatedFields) => {
    const current = JSON.parse(localStorage.getItem("user") || "{}");
    const merged = { ...current, ...updatedFields };
    localStorage.setItem("user", JSON.stringify(merged));
    dispatch({ type: "UPDATE_USER", payload: updatedFields });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
        loading: state.loading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}