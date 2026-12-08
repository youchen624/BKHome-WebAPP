// user router | /api/v1/users
// apps/api/src/modules/users/users.route.ts
import {
  Router,
  type Request,
  type Response,
  type CookieOptions,
} from "express";
import { usersService } from "./users.service.js";
import { requireAuth } from "../../shared/middleware/auth.middleware.js";

export const usersRouter = Router();

usersRouter.get("/me", requireAuth, async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ message: "Please login" });
  const profile = await usersService.getProfile(req.user.id);

  if (!profile) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.status(200).json(profile);
});
// usersRouter.get("/:id", requireAuth, async (req: Request, res: Response) => {});
