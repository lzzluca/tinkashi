/** Where testers write. Forwarded to the owner's mailbox; the only place the address is spelled. */
export const FEEDBACK_EMAIL = "feedback@tinkashi.com";

/** The link's target: the address alone. No subject or body, so nothing a user typed can end up in it. */
export const FEEDBACK_MAILTO = `mailto:${FEEDBACK_EMAIL}`;
