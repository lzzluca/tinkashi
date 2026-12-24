import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import InkMatrixPage from "./ink/InkMatrixPage";
import InkLivePanel from "./ink/InkLivePanel";
import "./ink/ink.css";
import "./ambience/room.css";
import { bindPaceToDocument } from "./ambience/pace";
import { bindAmbienceToDocument } from "./ambience/store";
import { bindReadingToDocument } from "./reading/store";
import { bindPreferencesToAccount } from "./preferences/sync";
import { ApiError } from "./lib/api";
import { useUIStore } from "./store/useUIStore";
import "./index.css";

// Safety net for fire-and-forget store actions (e.g. autosaves): any failure
// nobody awaited is shown to the user instead of vanishing. 401s are already
// handled by logging out.
window.addEventListener("unhandledrejection", (event) => {
  if (event.reason instanceof ApiError && event.reason.status === 401) return;
  useUIStore.getState().showError(event.reason);
});

bindAmbienceToDocument();
bindPaceToDocument();
bindReadingToDocument();
bindPreferencesToAccount();
// Nothing moves while the tab is hidden (the room, Ink).
const pause = () => document.documentElement.classList.toggle("paused", document.hidden);
document.addEventListener("visibilitychange", pause);
pause();

// The dev route that draws Ink's matrix with the real components (docs/proposals-design-docs/28-vibe.md, "Rules for the implementation").
const devInk = import.meta.env.DEV && (location.pathname === "/dev/ink" || location.hash === "#dev/ink");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {devInk ? <InkMatrixPage live={<InkLivePanel />} /> : <App />}
  </StrictMode>,
);
