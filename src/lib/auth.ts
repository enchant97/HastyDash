import { Context } from "hono";
import { getCookie } from "hono/cookie";
import z from "zod";
import { UserId, Username } from "./types";

export const SessionData = z.object({
  userId: UserId,
  username: Username,
})
export type SessionData = z.infer<typeof SessionData>

export async function getSessionData(c: Context): Promise<SessionData | null> {
  // checking if cookie exists first stops automatic generation of session
  return getCookie(c, 'sid') ? await c.var.session.get() : null
}

export async function clearSession(c: Context) {
  await c.var.session.delete()
}

export async function newSession(c: Context, data: SessionData) {
  await clearSession(c)
  await c.var.session.update(data)
}
