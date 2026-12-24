import { useState } from "react";
import LeftSidebar from "./LeftSidebar";
import CenterSection from "./CenterSection";
import RightSidebar from "./RightSidebar";
import FirstEntry from "./FirstEntry";
import { useBookStore } from "../store/useBookStore";

export default function AppLayout() {
  const loaded = useBookStore((s) => s.loaded);
  const hasBook = useBookStore((s) => s.books.length > 0);

  // The first book takes the first entry's place, and the button that had the
  // focus goes with it: the sidebar then puts the focus on that book in its list.
  const [fromFirstEntry, setFromFirstEntry] = useState(false);
  if (loaded && !hasBook && !fromFirstEntry) setFromFirstEntry(true);

  // Until the list has arrived nobody knows which of the two screens it is.
  if (!loaded) return null;
  if (!hasBook) return <FirstEntry />;

  return (
    <div className="flex h-screen gap-[var(--panel-gap)] overflow-hidden p-[var(--panel-gap)] text-[var(--ink)]">
      <LeftSidebar focusBook={fromFirstEntry} />
      <CenterSection />
      <RightSidebar />
    </div>
  );
}
