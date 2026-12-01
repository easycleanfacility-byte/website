// Request-bound side of admin auth: the session cookie and the current admin.
import { deleteCookie, getCookie, getRequestIP, setCookie } from "@tanstack/react-start/server";
import { SESSION_DAYS, createSession, deleteSession, userForSession } from "./auth";

export const SESSION_COOKIE = "ecfs_admin";

export function currentAdmin() {
  return userForSession(getCookie(SESSION_COOKIE));
}

/** Call right after a successful sign-in, with the password that was just checked. */
export async function startSession(password: string) {
  const { id } = await createSession(password);
  setCookie(SESSION_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env["NODE_ENV"] === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function endSession() {
  const id = getCookie(SESSION_COOKIE);
  if (id) await deleteSession(id);
  deleteCookie(SESSION_COOKIE, { path: "/" });
}

export function clientIp() {
  return getRequestIP({ xForwardedFor: true }) ?? "unknown";
}
