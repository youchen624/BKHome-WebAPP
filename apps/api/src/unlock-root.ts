// /apps/api/src/unlock-root.ts
// this should be executed only when required

import { isNull } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { db } from "./db/index.js";
import { users } from "./db/schema.js";
import { hashPassword } from "./shared/password.js";

(async () => {
  try {
    const tempPassword = randomBytes(24).toString("base64url");
    const passwordHash = await hashPassword(tempPassword);

    const updated = await db
      .update(users)
      .set({
        passwordHash,
        deletedAt: null,
      })
      .where(isNull(users.inviterId))
      .returning({ id: users.id });

    if (updated.length === 0) {
      await db.insert(users).values({
        email: "admin@localhost",
        username: "admin",
        displayName: "Admin",
        passwordHash,
        inviterId: null,
        invitationId: null,
        deletedAt: null,
      });
    }
    console.log("Unlocked root, one-time password:\n");
    console.log(tempPassword);
    console.log("==== ==== ==== ==== ==== ==== ==== ====");
    process.exit(0);
  } catch (e) {
    console.error("Unlock root failure\n", e);
    process.exit(1);
  }
})();
