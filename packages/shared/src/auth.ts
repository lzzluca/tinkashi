// ============================================================
// AUTH — the rules of a new password that api and web both state
// ============================================================

/**
 * The version of the Terms a new account accepts: the date their "Last updated"
 * line says (`apps/web/src/legal/terms.md`, a web test keeps the two equal). The
 * API records it, with the time, on the account it registers.
 */
export const TERMS_VERSION = "2026-12-19";

/** The fewest characters a new password may have: the API refuses fewer, the form says so. */
export const PASSWORD_MIN_CHARACTERS = 10;
