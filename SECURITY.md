# Security

## Report a vulnerability

Report it privately with [Report a vulnerability](https://github.com/lzzluca/tinkashi/security/advisories/new), not in an issue: issues are public. Say what you found and how to reproduce it. You will hear back within a week.

## How Tinkashi is protected

**Your account**
- Passwords are hashed with bcrypt. They need 10 characters at least, and the most common ones are refused.
- Attempts to log in, register, change a password or delete an account are limited. A failed login doesn't say whether the email exists.
- A login lasts 7 days at most. Logging out ends it on every device.

**Your books**
- Every request for a book checks that it is yours. [One test](apps/api/src/ownership.test.ts) tries the API's routes as another user.
- Ink can't change the text of a book by itself: what it writes is a proposal, and you accept it or not. That also bounds what a hostile text you import can make it do. [What was tried, and what remains a risk](docs/codebase/prompt-injection.md).

**Your provider's key**
- It is encrypted in the database (AES-256-GCM) with a key that lives outside it, in `.env`. A stolen copy of the database is not enough to read it.
- The app shows only its last 4 characters, and it is cut out of errors before they are logged.
- It is sent only to the provider you chose, at an address fixed in the code.

**The page**
- A strict Content-Security-Policy: scripts, styles and connections from Tinkashi's own address only, nothing inline, and no other site can frame it.
- No analytics, no cookies, no files from other servers.

**What you install**
- The container doesn't run as root and holds only what the app needs to run.
- It listens on your machine only (`127.0.0.1`), and the database is not reachable from outside Docker's network.
- There are no default passwords: it doesn't start until you have made your secrets.
- Tinkashi sends nothing home. It connects to the AI provider you chose, and nowhere else.
- Dependencies are locked to exact versions, and the actions and the base image that build it are pinned too.

## If my GitHub account were compromised

Someone who controlled it could publish a malicious version. No project can rule that out, and this one has a single maintainer. What makes it harder to do, and easier to notice:

- **Tinkashi never updates itself.** A new version reaches you only when you pull it.
- **Publishing the image waits for my approval** on GitHub, at every release.
- **Every image says where it comes from.** GitHub signs a statement of the commit and the workflow that built it. To check it before you install:

  ```bash
  gh attestation verify oci://ghcr.io/lzzluca/tinkashi:v0.1.0 --repo lzzluca/tinkashi
  ```

  It proves that the image was built here from that commit, and catches one that was swapped. It doesn't prove that the code is good: malicious code that got into the repository would pass.

What I suggest you do:

- **Pin a version**: set `TINKASHI_VERSION` in `.env` instead of following the latest.
- **Wait a few days before updating**, unless the release fixes a security problem, and read its notes first.
- **Back up the database before every update.** Going back to an older version may need it.
- **Limit what the server can reach** to the AI provider you chose, if your network lets you: a bad update would have a harder time sending your books out.

## What is up to you

- **HTTPS.** To open Tinkashi from other devices, put a reverse proxy with HTTPS in front of it. Without it, passwords and keys travel in clear.
- **Who can reach it.** Anyone who can open the page can register. If it is only for you, keep it on your home network or behind a VPN, or have the proxy ask for a password.
- **`.env`.** Whoever reads it and the database can read the keys saved in it. If you lose `LLM_MASTER_KEY`, the saved keys can't be read any more and have to be entered again.
- **Backups and updates.** Tinkashi makes no backup of a self-hosted instance and doesn't update itself.

## What it does not do

- Books, chats and notes are **not encrypted** in the database: whoever runs the server can read them. For 30 days it also keeps what was sent to the AI and what came back.
- What Ink needs of your book goes to the AI provider you chose, under that provider's terms.
- There is no two-factor login and no confirmation of the email address.
- The login token is kept in the browser's `localStorage`: a malicious script that got past the policy above could read it.
- Behind a proxy, the limits per address count everyone as one address, because the container sees only the proxy. The limit on attempts for one email still holds.
- Tinkashi has one maintainer, and nobody outside the project has audited it.

More detail, for who reads code: ["Security notes"](docs/codebase/development.md#security-notes).
