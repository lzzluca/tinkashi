import { create } from "zustand";
import { persist } from "zustand/middleware";
import { messageOf } from "../lib/errorMessage";

/** What an Accept says while it is switched off. */
export const ACCEPT_WHILE_WRITING = "Ink is still writing. Accept when it has finished.";

export type ActiveSection = "scenes" | "plot" | "characters" | "notes" | "instructions";

export const SETTINGS_TABS = ["ambience", "reading", "model", "instructions", "account"] as const;
export type SettingsTab = (typeof SETTINGS_TABS)[number];

/** A list of cards, one per row or side by side. */
export type ListView = "list" | "grid";

interface UIState {
  /** How the notes are shown. Kept in this browser, one choice for every book. */
  notesView: ListView;
  setNotesView: (view: ListView) => void;
  charactersView: ListView;
  setCharactersView: (view: ListView) => void;
  isLeftSidebarOpen: boolean;
  isRightSidebarOpen: boolean;
  leftSidebarWidth: number;
  rightSidebarWidth: number;
  activeSection: ActiveSection;
  error: string | null;
  isSettingsOpen: boolean;
  /** The tab Settings shows. It stays where it was left across a close. */
  settingsTab: SettingsTab;
  /** Opens Settings: on the tab a link leads to, or where it was left. */
  openSettings: (tab?: SettingsTab) => void;
  setSettingsTab: (tab: SettingsTab) => void;
  closeSettings: () => void;
  /** The import's window, on the active book. In the store because the first entry opens it and goes away with its first book. */
  isImportOpen: boolean;
  openImport: () => void;
  closeImport: () => void;
  toggleLeftSidebar: () => void;
  toggleRightSidebar: () => void;
  setLeftSidebarWidth: (width: number) => void;
  setRightSidebarWidth: (width: number) => void;
  setActiveSection: (section: ActiveSection) => void;
  /** A note or a character to show open in its section: set by a card that leads to it, taken once by the list that holds it. */
  rowToOpen: { what: "note" | "character"; id: string } | null;
  setRowToOpen: (row: { what: "note" | "character"; id: string } | null) => void;
  /** A turn of Ink is running: it may be writing into a proposal, so nothing is accepted meanwhile. */
  inkWriting: boolean;
  setInkWriting: (writing: boolean) => void;
  /** What a button of the app asks Ink in the user's name: the chat sends it as a message, once. */
  inkAsk: string | null;
  /** Asks Ink, with its panel open so that the answer is seen. */
  askInk: (message: string) => void;
  clearInkAsk: () => void;
  showError: (err: unknown) => void;
  dismissError: () => void;
}

/** 300px at the mockup's 1440, up to 500 on a wide screen: Ink's replies are prose. */
const initialRightSidebarWidth = () =>
  Math.min(500, Math.max(300, Math.round(300 + (window.innerWidth - 1440) * 0.3)));

/** On a small screen (the 1024×768 board) both columns start closed: the centre would be 430px otherwise. */
const wide = window.innerWidth >= 1100;

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
  notesView: "list",
  setNotesView: (view) => set({ notesView: view }),
  charactersView: "list",
  setCharactersView: (view) => set({ charactersView: view }),
  isLeftSidebarOpen: wide,
  isRightSidebarOpen: wide,
  leftSidebarWidth: 260,
  rightSidebarWidth: initialRightSidebarWidth(),
  activeSection: "scenes",
  error: null,
  isSettingsOpen: false,
  settingsTab: "ambience",
  openSettings: (tab) => set((s) => ({ isSettingsOpen: true, settingsTab: tab ?? s.settingsTab })),
  setSettingsTab: (tab) => set({ settingsTab: tab }),
  closeSettings: () => set({ isSettingsOpen: false }),
  isImportOpen: false,
  openImport: () => set({ isImportOpen: true }),
  closeImport: () => set({ isImportOpen: false }),
  toggleLeftSidebar: () =>
    set((s) => ({ isLeftSidebarOpen: !s.isLeftSidebarOpen })),
  toggleRightSidebar: () =>
    set((s) => ({ isRightSidebarOpen: !s.isRightSidebarOpen })),
  setLeftSidebarWidth: (width) => set({ leftSidebarWidth: width }),
  setRightSidebarWidth: (width) => set({ rightSidebarWidth: width }),
  setActiveSection: (section) => set({ activeSection: section }),
  rowToOpen: null,
  setRowToOpen: (row) => set({ rowToOpen: row }),
  inkWriting: false,
  setInkWriting: (writing) => set({ inkWriting: writing }),
  inkAsk: null,
  askInk: (message) => set({ inkAsk: message, isRightSidebarOpen: true }),
  clearInkAsk: () => set({ inkAsk: null }),
  showError: (err) =>
    set({ error: messageOf(err) }),
  dismissError: () => set({ error: null }),
    }),
    // Only the choices worth a next visit are kept: the rest starts again with the page.
    { name: "ink:ui", partialize: ({ notesView, charactersView }) => ({ notesView, charactersView }) },
  ),
);
