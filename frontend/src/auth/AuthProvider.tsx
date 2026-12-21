import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  clearToken,
  fetchMe,
  getToken,
  loginRequest,
  setToken,
  setUnauthorizedHandler,
} from "../api";
import type { User } from "../types";
import { AuthContext } from "./AuthContext";

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  // Only "loading" at startup if there is a saved token to check.
  const [isLoading, setIsLoading] = useState(() => getToken() !== null);

  // Any 401 from a protected request ends the session.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearToken();
      setUser(null);
      queryClient.clear();
      toast.error("Your session has expired. Please log in again.");
    });
    return () => setUnauthorizedHandler(null);
  }, [queryClient]);

  // On startup, turn a saved token into a user.
  useEffect(() => {
    if (getToken() === null) return;

    let cancelled = false;

    fetchMe()
      .then((me) => {
        if (!cancelled) setUser(me);
      })
      .catch(() => {
        clearToken();
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function login(email: string, password: string) {
    const token = await loginRequest(email, password);
    setToken(token);
    try {
      setUser(await fetchMe());
    } catch (error) {
      clearToken();
      throw error;
    }
  }

  function logout() {
    clearToken();
    setUser(null);
    queryClient.clear();
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}