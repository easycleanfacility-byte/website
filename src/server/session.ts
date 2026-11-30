// Request-bound side of admin auth: the session cookie and the current admin.
import { deleteCookie, getCookie, getRequestIP, setCookie } from "@tanstack/react-start/server";
import { SESSION_DAYS, createSession, deleteSession, userForSession } from "./auth";

export const SESSION_COOKIE = "ecfs_admin";

export function currentAdmin() {
  return userForSession(getCookie(SESSION_COOKIE));
}

export async function startSession(userId: number) {
  const { id } = await createSession(userId);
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
