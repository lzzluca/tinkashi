import { create } from "zustand";
import type { PublicUser } from "@ink/shared";
import { api, getToken, onUnauthorized, setToken } from "../lib/api";
import { useAmbienceStore } from "../ambience/store";
import { useReadingStore } from "../reading/store";
import { useUIStore } from "./useUIStore";

interface AuthState {
  user: PublicUser | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  /** Ends the session on the server, for every device of the account, and forgets the token here. */
  logout: () => void;
  /** Forgets the token here, closes Settings, and asks the server nothing: it is over there already (a 401, a deleted account). */
  forget: () => void;
  /** Changes the password, after the current one. Every other device is logged out; this one goes on with the token the server answers with. Rejects with the API's refusal. */
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  /** Deletes the account and everything in it, after the password; then the session is over and this browser's choices (wallpaper, reading) are the defaults. Rejects with the API's refusal. */
  deleteAccount: (password: string) => Promise<void>;
  init: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: getToken(),
  loading: false,
  error: null,

  async login(email, password) {
    set({ loading: true, error: null });
    try {
      const res = await api.post<{ token: string; user: PublicUser }>(
        "/auth/login",
        { email, password },
      );
      setToken(res.token);
      set({ user: res.user, token: res.token, loading: false });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : "Login failed", loading: false });
      throw err;
    }
  },

  async register(email, password) {
    set({ loading: true, error: null });
    try {
      const res = await api.post<{ token: string; user: PublicUser }>(
        "/auth/register",
        { email, password },
      );
      setToken(res.token);
      set({ user: res.user, token: res.token, loading: false });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : "Registration failed", loading: false });
      throw err;
    }
  },

  logout() {
    // Asked before the token is forgotten: the request reads it as it starts.
    // Not awaited: this browser logs out whatever the answer, and a failure
    // reaches the error banner (main.tsx), since the token then still lives on the server.
    if (get().token) void api.post("/auth/logout");
    get().forget();
  },

  forget() {
    setToken(null);
    set({ user: null, token: null });
    // Settings is mounted outside the auth gate: left open, it would stand over the login screen.
    useUIStore.getState().closeSettings();
  },

  async changePassword(currentPassword, newPassword) {
    const { token } = await api.post<{ token: string }>("/auth/change-password", { currentPassword, newPassword });
    setToken(token);
    set({ token });
  },

  async deleteAccount(password) {
    await api.post("/auth/delete-account", { password });
    get().forget();
    // The choices kept in this browser were the account's: the next one registered here starts from the defaults.
    useAmbienceStore.setState(useAmbienceStore.getInitialState());
    useAmbienceStore.persist.clearStorage();
    useReadingStore.setState(useReadingStore.getInitialState());
    useReadingStore.persist.clearStorage();
    useUIStore.setState({ notesView: "list", charactersView: "list" });
  },

  init() {
    const token = getToken();
    if (!token) return;
    set({ loading: true });
    api
      .get<PublicUser>("/auth/me")
      .then((user) => set({ user, token, loading: false }))
      .catch(() => {
        setToken(null);
        set({ user: null, token: null, loading: false });
      });
  },

  clearError() {
    set({ error: null });
  },
}));

onUnauthorized(() => useAuthStore.getState().forget());
