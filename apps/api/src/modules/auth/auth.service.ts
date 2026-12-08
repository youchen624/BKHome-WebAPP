// /apps/api/src/modules/auth/auth.service.ts
import crypto from "node:crypto";
import type { ChangePasswordInput, RegisterInput, LoginInput } from "@bkhome/core";
import { and, eq, gt, isNull, or, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { invitations, sessions, users } from "../../db/schema.js";
import { hashPassword, verifyPassword } from "../../shared/password.js";
import { hashSessionToken } from "../../shared/middleware/auth.middleware.js";

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const DUMMY_HASH =
  "$argon2id$v=19$m=65536,t=3,p=4$7GGXe9nPYM0DK+nXoVhcJw$fwq4DdaE+ewCM9upzCIQ1kG8jqSLtNpdogoE/LsGLYk";

// export interface RegisterInput {
//   inviteToken: string;
//   email: string;
//   username: string;
//   displayName: string;
//   password: string;
// }

// export interface LoginInput {
//   identifier: string; // email / username
//   password: string;
// }

// export interface ChangePasswordInput {
//   userId: number;
//   oldPassword: string;
//   newPassword: string;
// }

/**
 * create Session
 * return plain cookie-token and expires time
 */
async function createSession(userId: number) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();

  await db.insert(sessions).values({
    userId,
    tokenHash,
    expiresAt,
  });

  return { rawToken, expiresAt: new Date(expiresAt) };
}

export const authService = {
  /**
   * Invitation register by db Transaction
   */
  async register(input: RegisterInput) {
    const normalizedEmail = input.email.trim().toLowerCase();
    const normalizedUsername = input.username.trim();
    const nowIso = new Date().toISOString();

    const passwordHash = await hashPassword(input.password);

    const newUser = await db.transaction(async (tx) => {
      const [claimedInvite] = await tx
        .update(invitations)
        .set({ usedAt: nowIso })
        .where(
          and(
            eq(invitations.token, input.inviteToken.trim()),
            isNull(invitations.usedAt),
            isNull(invitations.revokedAt),
            gt(invitations.expiresAt, nowIso),
          ),
        )
        .returning({
          id: invitations.id,
          ownerId: invitations.ownerId,
        });

      if (!claimedInvite) {
        throw new Error("Invitation has been evoked, used or expired.");
      }

      const [createdUser] = await tx
        .insert(users)
        .values({
          email: normalizedEmail,
          username: normalizedUsername,
          displayName: input.displayName.trim(),
          passwordHash,
          inviterId: claimedInvite.ownerId,
          invitationId: claimedInvite.id,
        })
        .returning({
          id: users.id,
          uuid: users.uuid,
          email: users.email,
          username: users.username,
          displayName: users.displayName,
        });

      return createdUser;
    });

    if (!newUser) {
      throw new Error("Username or Email cannot be used");
    }

    const session = await createSession(newUser.id);
    return { user: newUser, session };
  },

  /**
   * Login | username / email
   */
  async login(input: LoginInput) {
    const cleanIdentifier = input.identifier.trim().toLowerCase();

    const [user] = await db
      .select()
      .from(users)
      .where(
        and(
          isNull(users.deletedAt),
          or(
            sql`lower(${users.email}) = ${cleanIdentifier}`,
            sql`lower(${users.username}) = ${cleanIdentifier}`,
          ),
        ),
      )
      .limit(1);

    const isLockedAccount = !user || user.passwordHash === "*";
    const targetHash = isLockedAccount ? DUMMY_HASH : user.passwordHash;
    const isPasswordMatch = await verifyPassword(targetHash, input.password);
    if (isLockedAccount || !isPasswordMatch) {
      throw new Error("Account or Password incorrect");
    }

    // root (Superuser) case
    if (user.inviterId === null) {
      const locked = await db
        .update(users)
        .set({ passwordHash: "*" })
        .where(
          and(eq(users.id, user.id), eq(users.passwordHash, user.passwordHash)),
        )
        .returning({ id: users.id });
      if (locked.length === 0) {
        throw new Error("Account or Password incorrect");
      }
    }

    // assign token
    const session = await createSession(user.id);

    return {
      user: {
        id: user.id,
        uuid: user.uuid,
        email: user.email,
        username: user.username,
        displayName: user.displayName,
      },
      session,
    };
  },

  /**
   * change Password
   */
  async changePassword(input: ChangePasswordInput & {userId: number}) {
    const [user] = await db
      .select()
      .from(users)
      .where(
        and(
          isNull(users.deletedAt),
          eq(users.id, input.userId),
        ),
      )
      .limit(1);

    // root (Superuser) 's password cannot be changed by manual action
    if (user?.inviterId === null) {
      throw new Error("Account's action not allowed");
    }

    const targetHash = !user ? DUMMY_HASH : user.passwordHash;
    const isPasswordMatch = await verifyPassword(targetHash, input.oldPassword);
    if (!user || !isPasswordMatch) {
      throw new Error("Account or Password incorrect");
    }

    const passwordHash = await hashPassword(input.newPassword);

    const updated = await db
      .update(users)
      .set({
        passwordHash,
        updatedAt: new Date().toISOString(),
      })
      .where(
        and(eq(users.id, user.id), eq(users.passwordHash, user.passwordHash)),
      )
      .returning({ id: users.id });
    if (updated.length === 0) {
      throw new Error("Account or Password incorrect");
    }

    await db.delete(sessions).where(eq(sessions.userId, input.userId));
  },

  /**
   * Logout | delete session
   */
  async logout(rawToken?: string) {
    if (!rawToken) return;
    const tokenHash = hashSessionToken(rawToken);
    await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
  },
};
