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
  const db = getDb();
  const result = db
    .prepare("INSERT INTO admin_users (email, password_hash) VALUES (?, ?)")
    .run(normalizeEmail(email), await hashPassword(password));
  return Number(result.lastInsertRowid);
}

export function listAdmins(): AdminUser[] {
  return getDb()
    .prepare("SELECT id, email, created_at FROM admin_users ORDER BY email")
    .all() as AdminUser[];
}

export function countAdmins() {
  return (getDb().prepare("SELECT COUNT(*) AS n FROM admin_users").get() as { n: number }).n;
}

export function deleteAdmin(id: number) {
  if (countAdmins() <= 1) throw new Error("You can't remove the last admin.");
  getDb().prepare("DELETE FROM admin_users WHERE id = ?").run(id);
}

export async function setAdminPassword(id: number, password: string) {
  const problem = checkPasswordRules(password);
  if (problem) throw new Error(problem);
  const db = getDb();
  db.prepare("UPDATE admin_users SET password_hash = ? WHERE id = ?").run(
    await hashPassword(password),
    id,
  );
  // Sign out every other device after a password change.
  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(id);
}

/** Returns the user when the email and password match, otherwise null. */
export async function authenticate(email: string, password: string) {
  const row = getDb()
    .prepare("SELECT id, email, created_at, password_hash FROM admin_users WHERE email = ?")
    .get(normalizeEmail(email)) as (AdminUser & { password_hash: string }) | undefined;
  // Hash anyway when the email is unknown, so response time doesn't reveal which emails exist.
  const ok = await verifyPassword(password, row?.password_hash ?? DUMMY_HASH);
  if (!row || !ok) return null;
  return { id: row.id, email: row.email, created_at: row.created_at } satisfies AdminUser;
}

const DUMMY_HASH = `scrypt$${"00".repeat(16)}$${"00".repeat(64)}`;

export function createSession(userId: number, now = Date.now()) {
  const id = randomBytes(32).toString("hex");
  const expiresAt = now + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(now);
  db.prepare("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)").run(
    id,
    userId,
    expiresAt,
  );
  return { id, expiresAt };
}

export function userForSession(sessionId: string | undefined, now = Date.now()) {
  if (!sessionId || !/^[0-9a-f]{64}$/.test(sessionId)) return null;
  const row = getDb()
    .prepare(
      `SELECT u.id, u.email, u.created_at, s.expires_at FROM sessions s
       JOIN admin_users u ON u.id = s.user_id WHERE s.id = ?`,
    )
    .get(sessionId) as (AdminUser & { expires_at: number }) | undefined;
  if (!row || row.expires_at < now) return null;
  return { id: row.id, email: row.email, created_at: row.created_at } satisfies AdminUser;
}

export function deleteSession(sessionId: string) {
  getDb().prepare("DELETE FROM sessions WHERE id = ?").run(sessionId);
}

/** Simple in-memory fixed-window limiter (per process), keyed by e.g. IP. */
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
