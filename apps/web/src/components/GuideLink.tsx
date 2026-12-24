import type { ReactNode } from "react";
import type { GuideSection } from "../guide/sections";

/** A link to the guide (apps/web/guide/), at the page of a section when one fits. A new tab, so the app stays where it is;
 *  the guide gets no handle on this window and no referrer. */
export default function GuideLink({ section, className, children }: { section?: GuideSection; className?: string; children: ReactNode }) {
  return (
    <a href={section ? `/guide/${section}/` : "/guide/"} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}
