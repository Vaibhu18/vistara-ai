import { Router } from "express";
import {
  createListingRequest,
  getAllListingRequests,
  getListingRequestById,
  approveListingRequest,
  rejectListingRequest,
} from "../controllers/propertyListingRequest.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import {
  validateRequestBody,
  validateSchema,
  validateQuery,
  validateIdParams,
} from "../middlewares/validation.middleware.js";
import {
  createPropertyRequestSchema,
  approvePropertyRequestSchema,
  rejectPropertyRequestSchema,
  propertyRequestListQuery,
} from "../validations/propertyListingRequest.schema.js";

const router = Router();
const adminOnly = [authenticate, authorize("ADMIN")];

// Public: Submit listing request
router.post(
  "/",
  validateRequestBody(),
  validateSchema(createPropertyRequestSchema),
  createListingRequest
);

// Admin: View all listing requests
router.get(
  "/",
  ...adminOnly,
  validateQuery(propertyRequestListQuery),
  getAllListingRequests
);

// Admin: Get single listing request details
router.get(
  "/:id",
  ...adminOnly,
  validateIdParams("id"),
  getListingRequestById
);

// Admin: Approve listing request & generate credentials
router.post(
  "/:id/approve",
  ...adminOnly,
  validateIdParams("id"),
  validateRequestBody(),
  validateSchema(approvePropertyRequestSchema),
  approveListingRequest
);

// Admin: Reject listing request
router.post(
  "/:id/reject",
  ...adminOnly,
  validateIdParams("id"),
  validateRequestBody(),
  validateSchema(rejectPropertyRequestSchema),
  rejectListingRequest
);

export default router;
