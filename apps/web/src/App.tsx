import { useEffect } from "react";
import { useAuthStore } from "./store/useAuthStore";
import { useBookStore } from "./store/useBookStore";
import { useUIStore } from "./store/useUIStore";
import LoginScreen from "./components/LoginScreen";
import AppLayout from "./components/AppLayout";
import ErrorBanner from "./components/ErrorBanner";
import StaleSaveBanner from "./components/StaleSaveBanner";
import SettingsDialog from "./components/SettingsDialog";
import SmallScreenPanel, { useWideEnough } from "./components/SmallScreenPanel";
import OtherTabPanel, { useOnlyTab } from "./components/OtherTabPanel";
import Backdrop from "./ambience/Backdrop";
import Soundscape from "./ambience/Soundscape";

export default function App() {
  const { user, token, loading, init } = useAuthStore();
  const loadBooks = useBookStore((s) => s.loadBooks);
  const clearBooks = useBookStore((s) => s.clear);
  const showError = useUIStore((s) => s.showError);
  const wideEnough = useWideEnough();
  const onlyTab = useOnlyTab();

  // A tab that is not the app's one asks nothing of the server.
  useEffect(() => {
    if (onlyTab) init();
  }, [init, onlyTab]);

  useEffect(() => {
    if (!onlyTab) return;
    if (token) {
      loadBooks().catch(showError);
    } else {
      clearBooks();
    }
  }, [onlyTab, token, loadBooks, clearBooks, showError]);

  if (!wideEnough) {
    return (
      <>
        <Backdrop />
        <SmallScreenPanel />
      </>
    );
  }

  if (onlyTab === false) {
    return (
      <>
        <Backdrop />
        <OtherTabPanel />
      </>
    );
  }

  if (loading || onlyTab === null) {
    return (
      <div className="flex h-screen items-center justify-center text-[var(--ink-muted)]">
        Loading…
      </div>
    );
  }

  return (
    <>
      <Backdrop />
      <Soundscape />
      {user ? <AppLayout /> : <LoginScreen />}
      <SettingsDialog />
      <StaleSaveBanner />
      <ErrorBanner />
    </>
  );
}
