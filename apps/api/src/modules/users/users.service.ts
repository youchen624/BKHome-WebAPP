// /apps/api/src/modules/users/users.service.ts
import { and, eq, gt, isNull, or, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { invitations, users } from "../../db/schema.js";
import { join } from "node:path";

export interface UserProfile {
  username: string;
  email: string;
  displayName: string;
  invitationToken: string | null;
}

export interface UserProfileInput {
  username: string | null;
  email: string | null;
  displayName: string | null;
}

export const usersService = {
  /**
   * Get user profile
   */
  async getProfile(userId: number): Promise<UserProfile | null> {
    const [user] = await db
      .select({
        username: users.username,
        displayName: users.displayName,
        email: users.email,
        invitationToken: invitations.token,
      })
      .from(users)
      .leftJoin(invitations, eq(users.invitationId, invitations.id))
      .where(and(isNull(users.deletedAt), eq(users.id, userId)))
      .limit(1);

    return user ?? null;
  },

  /**
   * Update user profile
   */
  async updateProfile(input: UserProfileInput) {},
};
