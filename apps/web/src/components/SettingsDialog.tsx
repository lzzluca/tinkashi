/** Settings, in five tabs: the ambience (the room, the sounds, the companion), reading, the model Ink runs on, the user's instructions for the writer, the account. Opened from the gear in the left sidebar's footer. */
import { useRef, useState } from "react";
import WallpaperPreview from "../ambience/WallpaperPreview";
import { seasonShown, useAmbienceStore, WALLPAPER_LABEL, WALLPAPERS, wallpaperShown, type Wallpaper } from "../ambience/store";
import { SEASONS, type Season } from "../ambience/season";
import { PROSE_FONT_LABEL, PROSE_FONTS, TEXT_SIZE_LABEL, TEXT_SIZES, useReadingStore } from "../reading/store";
import { SETTINGS_TABS, useUIStore, type SettingsTab } from "../store/useUIStore";
import { messageOf } from "../lib/errorMessage";
import { useAuthStore } from "../store/useAuthStore";
import ModelTab from "./ModelTab";
import InstructionsTab from "./InstructionsTab";
import FeedbackLine from "./FeedbackLine";
import { useModalDialog } from "./useModalDialog";

const SWATCH: Record<Wallpaper, string> = {
  none: "#f7f5f2",
  room: "linear-gradient(180deg, #2a2446 0%, #5e3d5e 45%, #b8674a 72%, #eaa262 100%)",
  harbour: "linear-gradient(180deg, #141a52 0%, #3a3a7e 40%, #6a5f8c 58%, #1f2b55 78%, #0c1230 100%)",
  xmas: "linear-gradient(180deg, #0a0d2c 0%, #2fe0c8 26%, #1b2258 46%, #c2283a 72%, #f2f5ff 100%)",
};
const SOON: ReadonlyArray<{ name: string; swatch: string }> = [
  { name: "Neon", swatch: "linear-gradient(180deg, #120a2a 0%, #6b1f7a 60%, #ff4fa3 100%)" },
  { name: "City", swatch: "linear-gradient(180deg, #1d2a4a 0%, #5a4a7a 55%, #f0a860 100%)" },
];

/** In its last week the Ambience tab says how many days Xmas has left. */
const XMAS_LAST_DAYS = 6;

const SEASON_LABEL: Record<Season, string> = { spring: "Spring", summer: "Summer", autumn: "Autumn", winter: "Winter" };

const TAB_LABEL: Record<SettingsTab, string> = { ambience: "Ambience", reading: "Reading", model: "Model", instructions: "Instructions", account: "Account" };

const H2 = "m-0 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]";

const PASSWORD_FIELD = "w-full max-w-sm rounded-md border border-[var(--hairline)] bg-[var(--field)] px-2.5 py-1 text-xs text-[var(--ink)] outline-none";

/** Change the password: the current one, the new one, the button. The server checks both; this browser stays signed in. */
function ChangePassword() {
  const changePassword = useAuthStore((s) => s.changePassword);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);
  const [changed, setChanged] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setRefusal(null);
    setChanged(false);
    try {
      await changePassword(current, next);
      setCurrent("");
      setNext("");
      setChanged(true);
    } catch (err) {
      setRefusal(messageOf(err));
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-2.5 border-t border-[var(--hairline)] pt-3.5">
      <h2 className={H2}>Change password</h2>
      <p className="m-0 text-[11px] leading-relaxed text-[var(--ink-muted)]">Logs you out on every other device.</p>
      <div className="flex flex-col gap-2">
        <input
          type="password"
          autoComplete="current-password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          placeholder="Current password"
          aria-label="Current password"
          className={PASSWORD_FIELD}
        />
        <input
          type="password"
          autoComplete="new-password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          placeholder="New password"
          aria-label="New password"
          className={PASSWORD_FIELD}
        />
        <button
          type="submit"
          disabled={busy || current === "" || next === ""}
          className="self-start rounded-lg border border-[var(--hairline)] px-2.5 py-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] disabled:opacity-40"
        >
          Change password
        </button>
      </div>
      {refusal && <p role="alert" className="m-0 text-[11px] text-[var(--error)]">{refusal}</p>}
      {changed && <p role="status" className="m-0 text-[11px] text-[var(--ink-muted)]">Password changed.</p>}
    </form>
  );
}

/** Delete the account: what goes, the password again, the button. The server checks the password; nothing is deleted without it. */
function DeleteAccount({ onDeleted }: { onDeleted: () => void }) {
  const deleteAccount = useAuthStore((s) => s.deleteAccount);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setRefusal(null);
    try {
      await deleteAccount(password);
      onDeleted();
    } catch (err) {
      setRefusal(messageOf(err));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-2.5 border-t border-[var(--hairline)] pt-3.5">
      <h2 className={H2}>Delete account</h2>
      <p className="m-0 text-[11px] leading-relaxed text-[var(--ink-muted)]">
        Deletes your account, your books and everything in them, your chats with Ink and your saved API key. This cannot be undone.
      </p>
      <div className="flex gap-2">
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Your password"
          aria-label="Your password, to delete the account"
          className="min-w-0 max-w-sm flex-1 rounded-md border border-[var(--hairline)] bg-[var(--field)] px-2.5 py-1 text-xs text-[var(--ink)] outline-none"
        />
        <button
          type="submit"
          disabled={busy || password === ""}
          className="shrink-0 rounded-lg border border-[var(--error)] px-2.5 py-1 text-xs text-[var(--error)] disabled:opacity-40"
        >
          Delete my account
        </button>
      </div>
      {refusal && <p role="alert" className="m-0 text-[11px] text-[var(--error)]">{refusal}</p>}
    </form>
  );
}

/** A row of exclusive choices, one pressed. */
function Choice<T extends string>({ name, options, label, value, onChange, disabled = false }: { name: string; options: readonly T[]; label: Record<T, string>; value: T; onChange: (v: T) => void; disabled?: boolean }) {
  return (
    <div role="group" aria-label={name} className="flex gap-0.5 rounded-lg bg-[var(--field)] p-0.5">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChange(o)}
          aria-pressed={o === value}
          disabled={disabled}
          className={`rounded-md px-2.5 py-1 text-xs disabled:cursor-default ${o === value ? "bg-[var(--panel-prose)] font-semibold text-[var(--ink)]" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"}`}
        >
          {label[o]}
        </button>
      ))}
    </div>
  );
}

export default function SettingsDialog() {
  const open = useUIStore((s) => s.isSettingsOpen);
  const close = useUIStore((s) => s.closeSettings);
  const tab = useUIStore((s) => s.settingsTab);
  const setTab = useUIStore((s) => s.setSettingsTab);
  const { followSeason, companion, sound, volume, setWallpaper, chooseSeason, setFollowSeason, setCompanion, setSound, setVolume } = useAmbienceStore();
  const season = useAmbienceStore(seasonShown);
  // Outside its days Xmas is not offered, and a user who chose it has the Room.
  const wallpaper = useAmbienceStore(wallpaperShown);
  const xmasTime = useAmbienceStore((s) => s.xmasTime);
  const xmasDaysLeft = useAmbienceStore((s) => s.xmasDaysLeft);
  const { textSize, font, setTextSize, setFont } = useReadingStore();
  const email = useAuthStore((s) => s.user?.email);
  const logout = useAuthStore((s) => s.logout);
  const { ref, closeOnBackdrop } = useModalDialog(open);
  const [previewing, setPreviewing] = useState(false);
  const previewButton = useRef<HTMLButtonElement>(null);
  const leavePreview = () => {
    setPreviewing(false);
    previewButton.current?.focus();
  };

  return (
    <>
    <dialog
      ref={ref}
      aria-labelledby="settings-dialog-title"
      onClose={close}
      onClick={closeOnBackdrop}
      className="m-auto w-[720px] max-w-[calc(100vw-32px)] rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-0 text-[var(--ink)] shadow-2xl backdrop:bg-black/45"
    >
      <div className="flex min-h-[520px]">
        <nav className="flex w-[132px] shrink-0 flex-col gap-0.5 border-r border-[var(--hairline)] p-2.5 pt-5">
          <div id="settings-dialog-title" className="px-2.5 pb-3 text-sm font-semibold">Settings</div>
          {SETTINGS_TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              aria-pressed={t === tab}
              className={`rounded-lg px-2.5 py-1.5 text-left text-xs ${t === tab ? "bg-[color-mix(in_srgb,var(--primary)_16%,transparent)] font-semibold" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"}`}
            >
              {TAB_LABEL[t]}
            </button>
          ))}
        </nav>
        {/* min-w-0: a row of fields is as wide as its fields ask, and without it the tab grows past the dialog */}
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-5">
          <div className="flex items-center justify-between">
            <h1 className="m-0 text-[15px] font-semibold">{TAB_LABEL[tab]}</h1>
            <button type="button" aria-label="Close" onClick={close} className="h-7 w-7 rounded-lg border border-[var(--hairline)] text-sm text-[var(--ink-muted)] hover:text-[var(--ink)]">
              ×
            </button>
          </div>

          {tab === "ambience" && (
            <>
              <section className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <h2 className={H2}>Wallpaper</h2>
                  <button
                    ref={previewButton}
                    type="button"
                    disabled={wallpaper === "none"}
                    onClick={() => setPreviewing(true)}
                    className="rounded-lg border border-[var(--hairline)] px-2.5 py-1 text-[11px] text-[var(--ink)] disabled:text-[var(--ink-muted)] disabled:opacity-60"
                  >
                    Preview
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {WALLPAPERS.filter((a) => a !== "xmas" || xmasTime).map((a) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => setWallpaper(a)}
                      aria-pressed={a === wallpaper}
                      className={`flex flex-col gap-1.5 rounded-[10px] p-2 text-left text-[11px] ${
                        a === wallpaper
                          ? "border-2 border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] font-semibold"
                          : "border border-[var(--hairline)]"
                      }`}
                    >
                      <span className="block h-9 rounded-md border border-[var(--hairline)]" style={{ background: SWATCH[a] }} />
                      {WALLPAPER_LABEL[a]}
                      {a === "xmas" && <> <span className="block text-[11px] font-normal text-[var(--ink-muted)]">until 6 Jan</span></>}
                    </button>
                  ))}
                  {SOON.map((s) => (
                    <button key={s.name} type="button" disabled className="flex flex-col gap-1.5 rounded-[10px] border border-dashed border-[var(--hairline)] p-2 text-left text-[11px] text-[var(--ink-muted)]">
                      <span className="block h-9 rounded-md" style={{ background: s.swatch }} />
                      {s.name} · soon
                    </button>
                  ))}
                </div>
                {xmasTime && xmasDaysLeft !== null && xmasDaysLeft <= XMAS_LAST_DAYS && (
                  <p className="m-0 text-[11px] text-[var(--ink-muted)]">
                    Xmas is available {xmasDaysLeft === 0 ? "until tonight" : `for ${xmasDaysLeft} more ${xmasDaysLeft === 1 ? "day" : "days"}`}, then back next December.
                  </p>
                )}
              </section>
              {wallpaper !== "none" && (
                <section className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <h2 className={H2}>Season</h2>
                    <label className="flex items-center gap-2 text-xs">
                      <input type="checkbox" checked={followSeason} disabled={wallpaper === "xmas"} onChange={(e) => setFollowSeason(e.target.checked)} className="accent-[var(--primary)]" />
                      Follow the season
                    </label>
                  </div>
                  <Choice name="Season" options={SEASONS} label={SEASON_LABEL} value={season} onChange={chooseSeason} disabled={wallpaper === "xmas"} />
                  {wallpaper === "xmas" && <p className="m-0 text-[11px] text-[var(--ink-muted)]">Xmas is always in winter.</p>}
                </section>
              )}
              {wallpaper !== "none" && (
                <section className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <h2 className={H2}>Sounds</h2>
                    <label className="flex items-center gap-2 text-xs">
                      <input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} className="accent-[var(--primary)]" />
                      Play the wallpaper's sounds
                    </label>
                  </div>
                  <input
                    type="range"
                    aria-label="Volume"
                    min={0}
                    max={1}
                    step={0.05}
                    value={volume}
                    disabled={!sound}
                    onChange={(e) => setVolume(e.target.valueAsNumber)}
                    className="w-full max-w-sm accent-[var(--primary)] disabled:opacity-50"
                  />
                </section>
              )}
              <section className="flex items-center justify-between border-t border-[var(--hairline)] pt-3.5">
                <label htmlFor="companion" className="flex flex-col gap-0.5 text-xs">
                  <span className="font-semibold">Companion</span>
                  <span className="text-[10px] text-[var(--ink-muted)]">Ink sits on the chat panel</span>
                </label>
                <input id="companion" type="checkbox" checked={companion} onChange={(e) => setCompanion(e.target.checked)} className="h-5 w-9 accent-[var(--primary)]" />
              </section>
            </>
          )}

          {tab === "reading" && (
            <>
              <p className="m-0 text-[11px] text-[var(--ink-muted)]">How a scene's text is set on screen. Your glasses, not the book: nothing of this reaches the export.</p>
              <section className="flex items-center justify-between">
                <span className="text-xs font-semibold">Text size</span>
                <Choice name="Text size" options={TEXT_SIZES} label={TEXT_SIZE_LABEL} value={textSize} onChange={setTextSize} />
              </section>
              <section className="flex items-center justify-between">
                <span className="text-xs font-semibold">Typeface</span>
                <Choice name="Typeface" options={PROSE_FONTS} label={PROSE_FONT_LABEL} value={font} onChange={setFont} />
              </section>
              <p className="m-0 rounded-lg bg-[var(--panel-prose)] px-4 py-3 font-(family-name:--prose-font) text-(length:--prose-size) leading-[1.85]">
                The rain had stopped by the time she reached the harbour, and the boats sat very still.
              </p>
            </>
          )}

          {tab === "model" && <ModelTab />}

          {tab === "instructions" && <InstructionsTab />}

          {tab === "account" && (
            <>
              <section className="flex items-center justify-between">
                <p className="m-0 flex flex-col gap-0.5 text-xs">
                  <span className="font-semibold">Signed in as</span>
                  <span className="text-[10px] text-[var(--ink-muted)]">{email}</span>
                </p>
                <button type="button" onClick={logout} className="rounded-lg border border-[var(--hairline)] px-2.5 py-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)]">
                  Log out
                </button>
              </section>
              <ChangePassword />
              <DeleteAccount onDeleted={close} />
              <LegalLinks />
            </>
          )}

          <FeedbackLine className="mt-auto border-t border-[var(--hairline)] pt-3" />
        </div>
      </div>
    </dialog>
    {/* A dialog of its own, over this one: Esc closes the one on top and leaves Settings open. */}
    {previewing && <WallpaperPreview onLeave={leavePreview} />}
    </>
  );
}

/** Settings › Account: the privacy notice and the terms (issue #505), each on its page of the site, in a new tab. */
function LegalLinks() {
  return (
    <p className="m-0 text-[11px] text-[var(--ink-muted)]">
      <a href="/privacy/" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--ink)]">Privacy notice</a> ·{" "}
      <a href="/terms/" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--ink)]">Terms</a>
    </p>
  );
}
