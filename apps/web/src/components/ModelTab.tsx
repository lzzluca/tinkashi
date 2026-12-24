/** Settings › Model: the provider key Ink runs on, at the user's expense, and the models picked for it. */
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import type { ModelOption, ModelProvider, ModelSettings, ModelSettingsAnswer, SaveModelSettings } from "@ink/shared";
import { api } from "../lib/api";
import { messageOf } from "../lib/errorMessage";
import GuideLink from "./GuideLink";

const LABEL = "flex flex-col gap-1 text-xs font-semibold";
const FIELD =
  "w-full max-w-sm rounded border border-[var(--hairline)] bg-[var(--field)] px-2 py-1 text-xs font-normal text-[var(--ink)] outline-none";
const BUTTON = "rounded-lg border border-[var(--hairline)] px-2.5 py-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] disabled:opacity-50";
const NOTE = "m-0 text-[10px] text-[var(--ink-muted)]";

interface Choice {
  provider: string;
  chatModel: string;
  /** Empty: the writer uses the chat's model. */
  writerModel: string;
}

const firstChoice = (provider: ModelProvider | undefined): Choice => ({
  provider: provider?.id ?? "",
  chatModel: provider?.models[0]?.id ?? "",
  writerModel: "",
});

/** The saved choice as the menus can show it: a model no longer offered gives way to the provider's first. */
function savedChoice(saved: ModelSettings, providers: ModelProvider[]): Choice {
  const provider = providers.find((p) => p.id === saved.provider);
  const offered = (id: string | null) => provider?.models.find((m) => m.id === id)?.id;
  return { ...firstChoice(provider ?? providers[0]), ...(offered(saved.chatModel) && { chatModel: saved.chatModel }), writerModel: offered(saved.writerModel) ?? "" };
}

export default function ModelTab() {
  const [providers, setProviders] = useState<ModelProvider[] | null>(null);
  const [saved, setSaved] = useState<ModelSettings | null>(null);
  const [choice, setChoice] = useState<Choice>(firstChoice(undefined));
  // The key lives in this field only until Save: in no store, and not in the browser's storage.
  const [apiKey, setApiKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    api
      .get<ModelSettingsAnswer>("/model")
      .then((answer) => {
        if (!current) return;
        setProviders(answer.providers);
        setSaved(answer.saved);
        setChoice(
          answer.saved
            ? savedChoice(answer.saved, answer.providers)
            : firstChoice(answer.providers[0]),
        );
      })
      .catch((err: unknown) => {
        if (current) setError(messageOf(err));
      });
    return () => {
      current = false;
    };
  }, []);

  if (!providers) {
    return error ? <p role="alert" className="m-0 text-xs text-[var(--error)]">{error}</p> : <p className={NOTE}>Loading…</p>;
  }

  const provider = providers.find((p) => p.id === choice.provider);
  const models = provider?.models ?? [];
  const best = models.find((m) => m.tier === "best" && (m.id === choice.chatModel || m.id === choice.writerModel));
  const savedProvider = providers.find((p) => p.id === saved?.provider);
  const key = apiKey.trim();

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const body: SaveModelSettings = { ...choice, writerModel: choice.writerModel || null, apiKey: key };
      setSaved(await api.put<ModelSettings>("/model", body));
      setApiKey("");
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.del("/model");
      setSaved(null);
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={(event) => void save(event)} className="flex flex-col gap-3">
      <p className="m-0 text-[11px] text-[var(--ink-muted)]">
        Ink runs on your own key from one of these providers: what it spends is billed to you by them.{" "}
        <GuideLink section="model" className="underline hover:text-[var(--ink)]">
          Which models have been tried
        </GuideLink>
      </p>

      {saved && (
        <section className="flex items-center justify-between gap-2 rounded-lg bg-[var(--field)] px-2.5 py-2">
          <p className="m-0 flex flex-col gap-0.5 text-xs">
            <span className="font-semibold">Saved</span>
            <span className="text-[10px] text-[var(--ink-muted)]">
              {savedProvider?.name ?? saved.provider} · key ending in {saved.keyLast4}
            </span>
          </p>
          <button type="button" aria-label="Remove the saved key" onClick={() => void remove()} disabled={busy} className={BUTTON}>
            Remove
          </button>
        </section>
      )}

      <label className={LABEL}>
        Provider
        <Select value={choice.provider} onChange={(value) => setChoice(firstChoice(providers.find((p) => p.id === value)))}>
          {providers.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </Select>
      </label>
      <label className={LABEL}>
        Chat model
        <Select value={choice.chatModel} onChange={(value) => setChoice({ ...choice, chatModel: value })}>
          <ModelOptions models={models} />
        </Select>
      </label>
      <label className={LABEL}>
        Writer model (optional)
        <Select value={choice.writerModel} onChange={(value) => setChoice({ ...choice, writerModel: value })}>
          <option value="">Same as the chat</option>
          <ModelOptions models={models} />
        </Select>
      </label>
      <label className={LABEL}>
        API key
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          aria-describedby="model-key-notice"
          placeholder={saved ? "Paste a key to replace the saved one" : "Paste your key"}
          className={FIELD}
        />
      </label>
      <p id="model-key-notice" className={NOTE}>
        While the app is in testing, your chats with Ink are saved so we can fix what goes wrong. Your API key is never saved in them.
      </p>

      {best && provider && (
        <p role="note" className="m-0 rounded-lg border border-[var(--hairline)] px-2.5 py-2 text-[11px]">
          {best.name} is one of {provider.name}'s most expensive models. Watch what it spends: the tokens under each of Ink's answers, and {provider.name}'s own usage page.
        </p>
      )}
      {error && <p role="alert" className="m-0 text-xs text-[var(--error)]">{error}</p>}

      <div className="flex items-center justify-end gap-2">
        {busy && <span className={NOTE}>Checking the key with the provider…</span>}
        <button type="submit" disabled={busy || key === ""} className={`${BUTTON} font-semibold text-[var(--ink)]`}>
          Save
        </button>
      </div>
    </form>
  );
}

/** A provider's models, the current ones first; the versions they superseded, when there are any, in a group of their own. */
function ModelOptions({ models }: { models: readonly ModelOption[] }) {
  const options = (earlier: boolean) =>
    models.filter((m) => m.earlier === earlier).map((m) => (
      <option key={m.id} value={m.id}>{m.name} · {m.tier}</option>
    ));
  const earlier = options(true);
  if (earlier.length === 0) return options(false);
  return (
    <>
      <optgroup label="Current">{options(false)}</optgroup>
      <optgroup label="Earlier versions">{earlier}</optgroup>
    </>
  );
}

/** A select with its own chevron, inset from the edge: the browser's arrow sits against the border. An inline SVG,
 *  as the CSP allows no data: image for a CSS one. */
function Select({ value, onChange, children }: { value: string; onChange: (value: string) => void; children: ReactNode }) {
  return (
    <span className="relative block max-w-sm">
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`${FIELD} appearance-none pr-8`}>
        {children}
      </select>
      <svg aria-hidden="true" viewBox="0 0 12 12" className="pointer-events-none absolute right-3 top-1/2 h-3 w-3 -translate-y-1/2 text-[var(--ink-muted)]">
        <path d="M2 4.5 6 8.5 10 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
