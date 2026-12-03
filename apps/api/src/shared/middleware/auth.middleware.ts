// /apps/api/src/shared/middleware/auth.middleware.ts
import { type Request, type Response, type NextFunction } from "express";
import crypto from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { db } from "../../db/index.js";
import { sessions, users } from "../../db/schema.js";

export const SESSION_COOKIE_NAME = "sid";

// extend Express Request type req.user, req.sessionId
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        uuid: string;
        email: string;
        username: string;
        displayName: string;
      };
      sessionId?: number;
    }
  }
}

/**
 * cookie.sid (session id) => SHA-256 Hash for db compare
 */
export function hashSessionToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

/**
 * verify HttpOnly Cookie Session mount req.user
 */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const rawToken = req.cookies?.[SESSION_COOKIE_NAME];
    if (!rawToken || typeof rawToken !== "string") {
      res.status(401).json({ message: "Token lost or expired" });
      return;
    }

    const tokenHash = hashSessionToken(rawToken);
    const nowIso = new Date().toISOString();

    // db select
    const [record] = await db
      .select({
        sessionId: sessions.id,
        userId: users.id,
        uuid: users.uuid,
        email: users.email,
        username: users.username,
        displayName: users.displayName,
      })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(
        and(
          eq(sessions.tokenHash, tokenHash),
          gt(sessions.expiresAt, nowIso),
          isNull(users.deletedAt),
        ),
      )
      .limit(1);

    if (!record) {
      res.clearCookie(SESSION_COOKIE_NAME);
      res.status(401).json({ message: "Token expired, please login" });
      return;
    }

    req.user = {
      id: record.userId,
      uuid: record.uuid,
      email: record.email,
      username: record.username,
      displayName: record.displayName,
    };
    req.sessionId = record.sessionId;

    next();
  } catch (error) {
    next(error);
  }
}
