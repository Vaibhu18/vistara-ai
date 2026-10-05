import { Router } from "express";
import { getDashboardStats } from "../controllers/dashboard.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/stats", authenticate, authorize("ADMIN", "EMPLOYEE"), getDashboardStats);

export default router;
