// The one admin login and its sessions. Pure logic (no request access) so it can be unit
// tested; the cookie side lives in session.ts.
//
// The login is fixed: ADMIN_EMAIL and ADMIN_PASSWORD, set in the hosting settings (Vercel →
// Settings → Environment Variables) and in .env locally. It is deliberately not written in
// the code, because the repository is public.
//
// Sessions are signed cookies, so signing in needs no database. The signing key is derived
// from the login itself (plus ADMIN_SESSION_SECRET, if set): changing the password signs out
// every device.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import "./env.ts";

export const SESSION_DAYS = 7;

export type AdminUser = { id: number; email: string; created_at: string };

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

/** The configured login, or null when ADMIN_EMAIL / ADMIN_PASSWORD aren't set. */
export function adminLogin() {
  const email = process.env["ADMIN_EMAIL"]?.trim();
  const password = process.env["ADMIN_PASSWORD"];
  return email && password ? { email: normalizeEmail(email), password } : null;
}

const admin = (email: string): AdminUser => ({ id: 1, email, created_at: "" });

const digest = (text: string) => createHash("sha256").update(text).digest();

/** Compares in constant time, so response timing doesn't reveal how close a guess was. */
function same(a: string, b: string) {
  return timingSafeEqual(digest(a), digest(b));
}

/** Returns the admin when the email and password match the configured login, otherwise null. */
export async function authenticate(email: string, password: string) {
  const login = adminLogin();
  if (!login) {
    console.error("Admin login isn't set up: add ADMIN_EMAIL and ADMIN_PASSWORD.");
    return null;
  }
  const emailOk = same(normalizeEmail(email), login.email);
  const passwordOk = same(password, login.password);
  return emailOk && passwordOk ? admin(login.email) : null;
}

function signingKey(login: { email: string; password: string }) {
  const extra = process.env["ADMIN_SESSION_SECRET"] ?? "";
  return digest(`ecfs-admin-session|${login.email}|${login.password}|${extra}`);
}

function sign(login: { email: string; password: string }, expiresAt: number) {
  return createHmac("sha256", signingKey(login))
    .update(`${login.email}|${expiresAt}`)
    .digest("hex");
}

/** A signed session token: "<expiry ms>.<signature>". */
export async function createSession(_userId: number, now = Date.now()) {
  const login = adminLogin();
  if (!login) throw new Error("Admin login isn't set up.");
  const expiresAt = now + SESSION_DAYS * 24 * 60 * 60 * 1000;
  return { id: `${expiresAt}.${sign(login, expiresAt)}`, expiresAt };
}

export async function userForSession(token: string | undefined, now = Date.now()) {
  const login = adminLogin();
  const match = token?.match(/^(\d{10,16})\.([0-9a-f]{64})$/);
  if (!login || !match) return null;
  const expiresAt = Number(match[1]);
  if (expiresAt < now) return null;
  const expected = Buffer.from(sign(login, expiresAt), "hex");
  const given = Buffer.from(match[2]!, "hex");
  return timingSafeEqual(expected, given) ? admin(login.email) : null;
}

/** Signed sessions have nothing stored server-side; signing out removes the cookie. */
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
