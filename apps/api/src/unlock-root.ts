// /apps/api/src/unlock-root.ts
// this should be executed only when required

import { randomBytes } from "node:crypto";
import { db } from "./db/index.js";
import { users } from "./db/schema.js";
import { hashPassword } from "./shared/password.js";

(async () => {
  try {
    const tempPassword = randomBytes(24).toString("base64url");
    const passwordHash = await hashPassword(tempPassword);
    await db
      .insert(users)
      .values({
        email: "admin",
        username: "admin",
        displayName: "Admin",
        passwordHash,
      })
      .onConflictDoUpdate({
        target: users.username,
        set: {
          passwordHash,
          deletedAt: null,
        },
      });
    console.log(tempPassword);
    process.exit(0);
  } catch (e) {
    console.error("Unlock root failure\n", e);
    process.exit(1);
  }
})();
