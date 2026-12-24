import { useEffect, useState } from "react";
import type { AgentModelAnswer, TrialStatus } from "@ink/shared";
import { api } from "../lib/api";
import { useUIStore } from "../store/useUIStore";
import { useNovelStore } from "../store/useNovelStore";
import Sidebar from "./Sidebar";
import ChatAgent from "./ChatAgent";
import TrialBar from "./TrialBar";
import InkStage, { PANEL_HEIGHT } from "../ink/InkStage";
import { useAmbienceStore } from "../ambience/store";

export default function RightSidebar() {
  const { isRightSidebarOpen, toggleRightSidebar, rightSidebarWidth, setRightSidebarWidth } =
    useUIStore();
  const companion = useAmbienceStore((s) => s.companion);
  const proposals = useNovelStore((s) => s.scenes.filter((scene) => scene.status === "proposed").length);
  const isSettingsOpen = useUIStore((s) => s.isSettingsOpen);
  // The chat model's name, as on the boards, and the trial when the account is on one. Cosmetic,
  // so a failed fetch shows nothing. Asked again when Settings closes: a key may have been saved.
  const [model, setModel] = useState("");
  const [writerModel, setWriterModel] = useState("");
  const [trial, setTrial] = useState<TrialStatus | null>(null);
  useEffect(() => {
    if (isSettingsOpen) return;
    api
      .get<AgentModelAnswer>("/agent/model")
      .then((r) => {
        setModel(r.model);
        setWriterModel(r.writerModel);
        setTrial(r.trial ?? null);
      })
      .catch(() => {
        setModel("");
        setWriterModel("");
        setTrial(null);
      });
  }, [isSettingsOpen]);

  // Ink's first message of the trial is not left behind a closed panel: it opens for it, once.
  const hasWelcome = Boolean(trial?.welcome);
  useEffect(() => {
    if (hasWelcome && !useUIStore.getState().isRightSidebarOpen) useUIStore.getState().toggleRightSidebar();
  }, [hasWelcome]);

  return (
    <Sidebar
      open={isRightSidebarOpen}
      onToggle={toggleRightSidebar}
      side="right"
      width={rightSidebarWidth}
      onResize={setRightSidebarWidth}
      title="Ink"
      titleNote={writerModel && writerModel !== model ? `${model} · writes with ${writerModel}` : model}
      railLabel={proposals > 0 ? `Ink · ${proposals} proposal${proposals === 1 ? "" : "s"}` : "Ink"}
      perch={companion ? <InkStage /> : undefined}
      perchHeight={companion ? PANEL_HEIGHT : 0}
      railPerch={companion ? <InkStage rail /> : undefined}
      railPerchHeight={companion ? PANEL_HEIGHT : 0}
    >
      <div className="flex h-full flex-col">
        {trial && <TrialBar trial={trial} />}
        <div className="min-h-0 flex-1">
          <ChatAgent trial={trial} onTrial={setTrial} />
        </div>
      </div>
    </Sidebar>
  );
}
