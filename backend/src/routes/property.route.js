import { Router } from "express";
import {
  getAllProperties, getPropertyById, createProperty, updateProperty, deleteProperty,
  getConfigurations, createConfiguration, updateConfiguration, deleteConfiguration,
} from "../controllers/property.controller.js";
import { authenticate, authorize, optionalAuthenticate } from "../middlewares/auth.middleware.js";
import { validateRequestBody, validateSchema, validateQuery, validateIdParams } from "../middlewares/validation.middleware.js";
import {
  propertySchema, propertyUpdateSchema, propertyConfigurationSchema, propertyConfigurationUpdateSchema, propertyListQuery,
} from "../validations/property.schema.js";

const router = Router();
const staff = [authenticate, authorize("ADMIN", "EMPLOYEE")];

// Public: browse
router.get("/", optionalAuthenticate, validateQuery(propertyListQuery), getAllProperties);
router.get("/:id", validateIdParams("id"), optionalAuthenticate, getPropertyById);
router.get("/:id/configurations", validateIdParams("id"), optionalAuthenticate, getConfigurations);

// Staff: manage
router.post("/", ...staff, validateRequestBody(), validateSchema(propertySchema), createProperty);
router.put("/:id", ...staff, validateIdParams("id"), validateRequestBody(), validateSchema(propertyUpdateSchema), updateProperty);
router.delete("/:id", authenticate, authorize("ADMIN"), validateIdParams("id"), deleteProperty);

router.post("/:id/configurations", ...staff, validateIdParams("id"), validateRequestBody(), validateSchema(propertyConfigurationSchema), createConfiguration);
router.put("/:id/configurations/:configId", ...staff, validateIdParams("id", "configId"), validateRequestBody(), validateSchema(propertyConfigurationUpdateSchema), updateConfiguration);
router.delete("/:id/configurations/:configId", authenticate, authorize("ADMIN"), validateIdParams("id", "configId"), deleteConfiguration);

export default router;
