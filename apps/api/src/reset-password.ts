// Gives the account of an email a new password, and prints it: for whoever
// runs a self-hosted instance, which sends no email (issue #573). Every
// session of the account ends. Run inside the container:
//
//   docker compose exec tinkashi node dist/reset-password.js someone@example.com
import { db } from "./db/index.js";
import { resetPassword } from "./modules/auth/auth.service.js";

const email = process.argv[2];
if (!email) {
  console.error("usage: node dist/reset-password.js <email>");
  process.exit(2);
}
try {
  const password = await resetPassword(email);
  if (password === null) {
    console.error(`No account has the email ${email}.`);
    process.exitCode = 1;
  } else {
    console.log(`The new password of ${email}: ${password}`);
    console.log("Give it to them by hand; they can change it in Settings › Account.");
  }
} finally {
  await db.$client.end();
}
