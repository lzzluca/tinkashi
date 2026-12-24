import { SUPPORT_URL } from "../lib/support";

/** A link to the page where a user can support the app (issue #360). A plain link in a new tab: nothing of the payment
 *  service is loaded here, and its page gets no handle on this window and no referrer. */
export default function SupportLink({ className }: { className?: string }) {
  return (
    <a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer" className={className}>
      Donate
    </a>
  );
}
