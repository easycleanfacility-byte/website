// The one admin login and its sessions. Pure logic (no request access) so it can be unit
// tested; the cookie side lives in session.ts.
//
// The login is built in: BUILT_IN_LOGIN below holds the email and a fingerprint of the
// password, never the password itself (the repository is public). The fingerprint is a slow
// scrypt hash, so it can check a password but can't be turned back into one. To change the
// built-in password, run `npm run admin:password` and paste its output over BUILT_IN_LOGIN.
//
// ADMIN_EMAIL and ADMIN_PASSWORD, when both are set in the hosting settings (or .env), replace
// the built-in login.
//
// Sessions are cookies, so signing in needs no database. A session holds a secret derived from
// the password, so changing the password signs out every device.
import { createHash, createHmac, scrypt, timingSafeEqual } from "node:crypto";
import "./env.ts";

export const SESSION_DAYS = 7;

export type AdminUser = { id: number; email: string; created_at: string };

/** The built-in login. Replace with the output of `npm run admin:password`. */
let BUILT_IN_LOGIN = {
  email: "info@easycleanfacility.in",
  salt: "16158e5c73c1c719594168f0a20b3e85",
  check: "3922cd2167156154449b8c7d755fcbc64d35280399673b53cdc662ddf56d550c",
};

/** Test hook: swap the built-in login (tests make their own, so no password sits in the repo). */
export function setBuiltInLoginForTests(login: typeof BUILT_IN_LOGIN) {
  BUILT_IN_LOGIN = login;
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

type Login =
  | { kind: "settings"; email: string; password: string }
  | { kind: "built-in"; email: string; salt: string; check: string };

/** The login in use: the ADMIN_EMAIL / ADMIN_PASSWORD settings if both are set, else built in. */
export function adminLogin(): Login {
  const email = process.env["ADMIN_EMAIL"]?.trim();
  const password = process.env["ADMIN_PASSWORD"];
  if (email && password) return { kind: "settings", email: normalizeEmail(email), password };
  return { kind: "built-in", ...BUILT_IN_LOGIN, email: normalizeEmail(BUILT_IN_LOGIN.email) };
}

const admin = (email: string): AdminUser => ({ id: 1, email, created_at: "" });

const sha256 = (data: string | Buffer) => createHash("sha256").update(data).digest();

/** Compares in constant time, so response timing doesn't reveal how close a guess was. */
function same(a: string | Buffer, b: string | Buffer) {
  return timingSafeEqual(sha256(a), sha256(b));
}

function scryptKey(password: string, saltHex: string) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(
      password,
      Buffer.from(saltHex, "hex"),
      32,
      { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 },
      (error, key) => (error ? reject(error) : resolve(key)),
    ),
  );
}

/**
 * The session secret for a password: only someone who knows the password can produce it,
 * and the code keeps just its SHA-256 (the `check`).
 */
async function sessionSecret(password: string, saltHex: string) {
  return createHmac("sha256", await scryptKey(password, saltHex))
    .update("ecfs-admin-session")
    .digest();
}

/** Builds a BUILT_IN_LOGIN value for an email and password (used by `npm run admin:password`). */
export async function fingerprint(email: string, password: string, saltHex: string) {
  const check = sha256(await sessionSecret(password, saltHex)).toString("hex");
  return { email: normalizeEmail(email), salt: saltHex, check };
}

/** Returns the admin when the email and password match the login, otherwise null. */
export async function authenticate(email: string, password: string) {
  const login = adminLogin();
  const emailOk = same(normalizeEmail(email), login.email);
  let passwordOk: boolean;
  if (login.kind === "settings") passwordOk = same(password, login.password);
  else {
    const secret = await sessionSecret(password, login.salt);
    passwordOk = timingSafeEqual(sha256(secret), Buffer.from(login.check, "hex"));
  }
  return emailOk && passwordOk ? admin(login.email) : null;
}

function settingsSignature(login: { email: string; password: string }, expiresAt: number) {
  const extra = process.env["ADMIN_SESSION_SECRET"] ?? "";
  const key = sha256(`ecfs-admin-session|${login.email}|${login.password}|${extra}`);
  return createHmac("sha256", key).update(`${login.email}|${expiresAt}`).digest("hex");
}

/**
 * A session token "<expiry ms>.<64 hex>", made right after a successful sign-in with that
 * password. Settings login: an HMAC signature. Built-in login: the session secret.
 */
export async function createSession(password: string, now = Date.now()) {
  const login = adminLogin();
  const expiresAt = now + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const proof =
    login.kind === "settings"
      ? settingsSignature(login, expiresAt)
      : (await sessionSecret(password, login.salt)).toString("hex");
  return { id: `${expiresAt}.${proof}`, expiresAt };
}

export async function userForSession(token: string | undefined, now = Date.now()) {
  const login = adminLogin();
  const match = token?.match(/^(\d{10,16})\.([0-9a-f]{64})$/);
  if (!match) return null;
  const expiresAt = Number(match[1]);
  if (expiresAt < now) return null;
  const given = Buffer.from(match[2]!, "hex");
  const ok =
    login.kind === "settings"
      ? timingSafeEqual(Buffer.from(settingsSignature(login, expiresAt), "hex"), given)
      : timingSafeEqual(sha256(given), Buffer.from(login.check, "hex"));
  return ok ? admin(login.email) : null;
}

/** Sessions have nothing stored server-side; signing out removes the cookie. */
export async function deleteSession(_token: string) {}

/**
 * Simple in-memory fixed-window limiter, keyed by e.g. IP. Per server instance: on Vercel
 * each instance counts separately, so it slows abuse rather than capping it exactly.
 */
export function createRateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, { count: number; start: number }>();
  return {
    /** True when this key has already used up its attempts in the current window. */
    blocked(key: string, now = Date.now()) {
      const entry = hits.get(key);
      return !!entry && now - entry.start < windowMs && entry.count >= limit;
    },
    hit(key: string, now = Date.now()) {
      const entry = hits.get(key);
      if (!entry || now - entry.start >= windowMs) hits.set(key, { count: 1, start: now });
      else entry.count++;
      if (hits.size > 10_000) {
        for (const [k, v] of hits) if (now - v.start >= windowMs) hits.delete(k);
      }
    },
    reset(key: string) {
      hits.delete(key);
    },
  };
}

export const loginLimiter = createRateLimiter(5, 15 * 60 * 1000);
