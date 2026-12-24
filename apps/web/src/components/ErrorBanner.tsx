import { useUIStore } from "../store/useUIStore";

export default function ErrorBanner() {
  const error = useUIStore((s) => s.error);
  const dismissError = useUIStore((s) => s.dismissError);

  if (!error) return null;

  return (
    <div
      role="alert"
      className="fixed bottom-4 left-1/2 z-50 flex max-w-md -translate-x-1/2 items-start gap-3 rounded-md border border-[var(--error)] bg-[var(--surface)] px-4 py-2 text-sm text-[var(--error)] shadow-md"
    >
      <span className="flex-1">{error}</span>
      <button onClick={dismissError} title="Dismiss" aria-label="Dismiss" className="hover:opacity-70">
        ×
      </button>
    </div>
  );
}
