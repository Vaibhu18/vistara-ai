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

router.post(
  "/",
  validateRequestBody(),
  validateSchema(createPropertyRequestSchema),
  createListingRequest
);

router.get(
  "/",
  ...adminOnly,
  validateQuery(propertyRequestListQuery),
  getAllListingRequests
);

router.get(
  "/:id",
  ...adminOnly,
  validateIdParams("id"),
  getListingRequestById
);

router.post(
  "/:id/approve",
  ...adminOnly,
  validateIdParams("id"),
  validateRequestBody(),
  validateSchema(approvePropertyRequestSchema),
  approveListingRequest
);

router.post(
  "/:id/reject",
  ...adminOnly,
  validateIdParams("id"),
  validateRequestBody(),
  validateSchema(rejectPropertyRequestSchema),
  rejectListingRequest
);

export default router;
