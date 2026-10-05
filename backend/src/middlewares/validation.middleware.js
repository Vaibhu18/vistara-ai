import { errorResponse } from "../utils/response.js";
import { objectId } from "../validations/common.js";

export const validateRequestBody = () => (req, res, next) => {
  if (["POST", "PUT", "PATCH"].includes(req.method)) {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return errorResponse(res, 400, "INVALID_REQUEST_BODY", "Request body must be a valid JSON object.");
    }
    if (Object.keys(req.body).length === 0) {
      return errorResponse(res, 400, "EMPTY_REQUEST_BODY", "Request body cannot be empty.");
    }
  }
  next();
};

function firstMessage(error) {
  const issue = error?.issues?.[0];
  if (!issue) return "Invalid request data.";
  const path = issue.path?.length ? `${issue.path.join(".")}: ` : "";
  // Prefer clean user-facing messages for our own custom messages; include field path otherwise.
  return issue.code === "custom" || issue.message?.endsWith(".") ? issue.message : `${path}${issue.message}`;
}

export const validateSchema = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) return errorResponse(res, 400, "VALIDATION_ERROR", firstMessage(result.error));
  req.body = result.data;
  return next();
};

/**
 * Validate + coerce query-string params. Anything not declared in the schema is dropped, and
 * operator payloads such as ?status[$ne]=NEW are rejected because the schema expects primitives.
 */
export const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) return errorResponse(res, 400, "VALIDATION_ERROR", firstMessage(result.error));
  req.validQuery = result.data;
  return next();
};

export const validateIdParams = (...names) => {
  const schema = objectId("ID");
  return (req, res, next) => {
    for (const name of names.length ? names : ["id"]) {
      if (!schema.safeParse(req.params[name]).success) {
        return errorResponse(res, 400, "INVALID_ID", `Invalid ${name === "id" ? "ID" : name}.`);
      }
    }
    return next();
  };
};
