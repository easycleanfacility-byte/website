// Change the built-in admin login (src/server/auth.ts → BUILT_IN_LOGIN).
//   npm run admin:password -- you@company.in
// Asks for the new password, then prints the block to paste over BUILT_IN_LOGIN. Only a
// fingerprint of the password is printed: the repository is public, so the password itself
// must never be written into the code.
import { randomBytes } from "node:crypto";
import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";
import { fingerprint } from "../src/server/auth.ts";

const email = process.argv[2];
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Usage: npm run admin:password -- you@company.in");
  process.exit(1);
}
const rl = createInterface({ input: stdin, output: stdout });
const password = await rl.question("New password: ");
rl.close();
if (password.length < 10) {
  console.error("Use at least 10 characters.");
  process.exit(1);
}
const login = await fingerprint(email, password, randomBytes(16).toString("hex"));
console.log("\nPaste this over BUILT_IN_LOGIN in src/server/auth.ts, then commit and push:\n");
console.log(`let BUILT_IN_LOGIN = ${JSON.stringify(login, null, 2).replace(/"(\w+)":/g, "$1:")};`);
