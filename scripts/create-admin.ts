// Create (or reset the password of) an admin account for /admin.
//   npm run admin:create -- you@company.in
// Prompts for the password. Uses the same database as the server: the hosted (Turso) one
// when TURSO_DATABASE_URL is set (in .env or the shell), otherwise DATA_DIR (default ./data).
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import {
  checkPasswordRules,
  createAdmin,
  normalizeEmail,
  setAdminPassword,
} from "../src/server/auth.ts";
import { closeDb, getDb } from "../src/server/db.ts";

const email = process.argv[2];
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Usage: npm run admin:create -- you@company.in");
  process.exit(1);
}

const rl = createInterface({ input: stdin, output: stdout });
const password = await rl.question("Password (at least 10 characters): ");
const again = await rl.question("Repeat password: ");
rl.close();

if (password !== again) {
  console.error("Passwords don't match.");
  process.exit(1);
}
const problem = checkPasswordRules(password);
if (problem) {
  console.error(problem);
  process.exit(1);
}

const existing = await (
  await getDb()
).get<{ id: number }>("SELECT id FROM admin_users WHERE email = ?", normalizeEmail(email));
if (existing) {
  await setAdminPassword(existing.id, password);
  console.log(`Password updated for ${normalizeEmail(email)}.`);
} else {
  await createAdmin(email, password);
  console.log(`Admin ${normalizeEmail(email)} created. Log in at /admin.`);
}
await closeDb();
