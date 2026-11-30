// Admin accounts, passwords and sessions. Pure database logic (no request access) so it
// can be unit tested; the cookie side lives in session.ts.
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { getDb } from "./db.ts";

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

export const SESSION_DAYS = 7;
export const MIN_PASSWORD_LENGTH = 10;

export type AdminUser = { id: number; email: string; created_at: string };

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [scheme, saltHex, hashHex] = stored.split("$");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scryptAsync(password, Buffer.from(saltHex, "hex"), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function checkPasswordRules(password: string) {
  if (password.length < MIN_PASSWORD_LENGTH)
    return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  return null;
}

export async function createAdmin(email: string, password: string) {
  const problem = checkPasswordRules(password);
  if (problem) throw new Error(problem);
  const hash = await hashPassword(password);
  const result = await (
    await getDb()
  ).run(
    "INSERT INTO admin_users (email, password_hash) VALUES (?, ?)",
    normalizeEmail(email),
    hash,
  );
  return result.lastInsertRowid;
}

export async function listAdmins(): Promise<AdminUser[]> {
  return (await getDb()).all<AdminUser>(
    "SELECT id, email, created_at FROM admin_users ORDER BY email",
  );
}

export async function countAdmins() {
  const row = await (await getDb()).get<{ n: number }>("SELECT COUNT(*) AS n FROM admin_users");
  return Number(row?.n ?? 0);
}

export async function deleteAdmin(id: number) {
  if ((await countAdmins()) <= 1) throw new Error("You can't remove the last admin.");
  // Sessions go too (explicitly: hosted databases may not enforce ON DELETE CASCADE).
  await (
    await getDb()
  ).transaction([
    { sql: "DELETE FROM sessions WHERE user_id = ?", args: [id] },
    { sql: "DELETE FROM admin_users WHERE id = ?", args: [id] },
  ]);
}

export async function setAdminPassword(id: number, password: string) {
  const problem = checkPasswordRules(password);
  if (problem) throw new Error(problem);
  const hash = await hashPassword(password);
  // Sign out every other device after a password change.
  await (
    await getDb()
  ).transaction([
    { sql: "UPDATE admin_users SET password_hash = ? WHERE id = ?", args: [hash, id] },
    { sql: "DELETE FROM sessions WHERE user_id = ?", args: [id] },
  ]);
}

/** Returns the user when the email and password match, otherwise null. */
export async function authenticate(email: string, password: string) {
  const row = await (
    await getDb()
  ).get<AdminUser & { password_hash: string }>(
    "SELECT id, email, created_at, password_hash FROM admin_users WHERE email = ?",
    normalizeEmail(email),
  );
  // Hash anyway when the email is unknown, so response time doesn't reveal which emails exist.
  const ok = await verifyPassword(password, row?.password_hash ?? DUMMY_HASH);
  if (!row || !ok) return null;
  return { id: row.id, email: row.email, created_at: row.created_at } satisfies AdminUser;
}

const DUMMY_HASH = `scrypt$${"00".repeat(16)}$${"00".repeat(64)}`;

export async function createSession(userId: number, now = Date.now()) {
  const id = randomBytes(32).toString("hex");
  const expiresAt = now + SESSION_DAYS * 24 * 60 * 60 * 1000;
  await (
    await getDb()
  ).transaction([
    { sql: "DELETE FROM sessions WHERE expires_at < ?", args: [now] },
    {
      sql: "INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)",
      args: [id, userId, expiresAt],
    },
  ]);
  return { id, expiresAt };
}

export async function userForSession(sessionId: string | undefined, now = Date.now()) {
  if (!sessionId || !/^[0-9a-f]{64}$/.test(sessionId)) return null;
  const row = await (
    await getDb()
  ).get<AdminUser & { expires_at: number }>(
    `SELECT u.id, u.email, u.created_at, s.expires_at FROM sessions s
       JOIN admin_users u ON u.id = s.user_id WHERE s.id = ?`,
    sessionId,
  );
  if (!row || Number(row.expires_at) < now) return null;
  return { id: row.id, email: row.email, created_at: row.created_at } satisfies AdminUser;
}

export async function deleteSession(sessionId: string) {
  await (await getDb()).run("DELETE FROM sessions WHERE id = ?", sessionId);
}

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
