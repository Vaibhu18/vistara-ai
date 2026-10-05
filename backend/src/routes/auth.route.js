import { Router } from "express";
import { loginUser, logoutUser, refreshAccessToken, getAuthUser, updateProfile, changePassword } from "../controllers/auth.controller.js";
import { authenticate, optionalAuthenticate } from "../middlewares/auth.middleware.js";
import { validateRequestBody, validateSchema } from "../middlewares/validation.middleware.js";
import { loginLimiter, authLimiter } from "../middlewares/rateLimit.middleware.js";
import { loginSchema, updateProfileSchema, changePasswordSchema } from "../validations/auth.schema.js";

const router = Router();

// NOTE: there is intentionally no public /register. Staff accounts are created by an ADMIN (POST /users)
// or by the seed script. A public register endpoint that accepted a `role` was a privilege-escalation hole.
router.post("/login", loginLimiter, validateRequestBody(), validateSchema(loginSchema), loginUser);
router.post("/logout", optionalAuthenticate, logoutUser);
router.post("/refresh-token", authLimiter, refreshAccessToken);
router.get("/me", authenticate, getAuthUser);
router.put("/me", authenticate, validateRequestBody(), validateSchema(updateProfileSchema), updateProfile);
router.put("/change-password", authenticate, validateRequestBody(), validateSchema(changePasswordSchema), changePassword);

export default router;
