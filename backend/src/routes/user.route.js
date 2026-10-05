import { Router } from "express";
import { getAllEmployees, getAssignableEmployees, createEmployee, toggleEmployeeStatus, updateEmployee } from "../controllers/user.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validateRequestBody, validateSchema, validateQuery, validateIdParams } from "../middlewares/validation.middleware.js";
import { createEmployeeSchema, updateEmployeeSchema, employeeListQuery } from "../validations/user.schema.js";

const router = Router();

// Only ADMIN can manage employees
router.use(authenticate, authorize("ADMIN"));

router.get("/", validateQuery(employeeListQuery), getAllEmployees);
router.get("/assignable", getAssignableEmployees);
router.post("/", validateRequestBody(), validateSchema(createEmployeeSchema), createEmployee);
router.patch("/:id/status", validateIdParams("id"), toggleEmployeeStatus);
router.put("/:id", validateIdParams("id"), validateRequestBody(), validateSchema(updateEmployeeSchema), updateEmployee);

export default router;
