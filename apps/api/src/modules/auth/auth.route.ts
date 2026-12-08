// auth router | /api/v1/auth
// apps/api/src/modules/auth/auth.route.ts
import {
  Router,
  type Request,
  type Response,
  type CookieOptions,
} from "express";
import { authService } from "./auth.service.js";
import {
  requireAuth,
  SESSION_COOKIE_NAME,
} from "../../shared/middleware/auth.middleware.js";
import { LoginSchema } from "@bkhome/core";

export const authRouter = Router();

const isProd = process.env.NODE_ENV === "production";

function getCookieOptions(expires?: Date): CookieOptions {
  return {
    httpOnly: true,
    secure: isProd, // HTTPS
    sameSite: "lax", // or "strict"
    path: "/",
    ...(expires ? { expires } : {}),
  };
}

// POST /api/v1/auth/register
authRouter.post("/register", async (req: Request, res: Response) => {
  try {
    const { inviteToken, email, username, displayName, password } = req.body;
    if (!inviteToken || !email || !username || !displayName || !password) {
      res.status(400).json({ message: "Please complete all field" });
      return;
    }

    const { user, session } = await authService.register({
      inviteToken,
      email,
      username,
      displayName,
      password,
    });

    res.cookie(
      SESSION_COOKIE_NAME,
      session.rawToken,
      getCookieOptions(session.expiresAt),
    );
    res.status(201).json({ user });
  } catch (err: any) {
    // PostgreSQL UNIQUE conflict 23505: email or username duplicated
    if (err?.code === "23505") {
      res
        .status(409)
        .json({ message: "Email or Username has been registered" });
      return;
    }
    res.status(400).json({ message: err.message || "Register failed" });
  }
});

// POST /api/v1/auth/password/change
authRouter.post("/password/change", async (req: Request, res: Response) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Please login" });
    }

    await authService.changePassword({ userId, oldPassword, newPassword});
    res.clearCookie(SESSION_COOKIE_NAME, getCookieOptions());
    res.status(204).end();
  } catch (e: any) {
    res.status(400).json({ message: e.message || "Password changing failed" });
  }
});

// POST /api/v1/auth/login
authRouter.post("/login", async (req: Request, res: Response) => {
  try {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0]?.message || "Invalid input"
      });
    }
    // const { identifier, password } = req.body;
    // if (!identifier || !password) {
    //   res.status(400).json({ message: "Please enter account and password" });
    //   return;
    // }

    const { user, session } = await authService.login(parsed.data);

    // #TODO rememberMe usage?

    res.cookie(
      SESSION_COOKIE_NAME,
      session.rawToken,
      getCookieOptions(session.expiresAt),
    );
    res.json({ user });
  } catch (err: any) {
    res.status(401).json({ message: err.message || "Login failed" });
  }
});

// POST /api/v1/auth/logout
authRouter.post("/logout", async (req: Request, res: Response) => {
  const rawToken = req.cookies?.[SESSION_COOKIE_NAME];
  await authService.logout(rawToken);
  res.clearCookie(SESSION_COOKIE_NAME, getCookieOptions());
  res.status(204).send();
});

// GET /api/v1/auth/me check login-state
authRouter.get("/me", requireAuth, (req: Request, res: Response) => {
  res.json({ user: req.user });
});
