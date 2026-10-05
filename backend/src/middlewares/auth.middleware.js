import User from "../models/user.model.js";
import { verifyAccessToken } from "../utils/jwt.js";
import { errorResponse } from "../utils/response.js";

function readToken(req) {
  let token = req.cookies?.accessToken || null;
  if (!token && req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }
  return token;
}

export async function authenticate(req, res, next) {
  try {
    const token = readToken(req);
    if (!token) return errorResponse(res, 401, "AUTHENTICATION_REQUIRED", "Authentication is required.");

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        return errorResponse(res, 401, "TOKEN_EXPIRED", "Access token has expired.");
      }
      return errorResponse(res, 401, "INVALID_ACCESS_TOKEN", "Invalid access token.");
    }

    if (!payload?.id) return errorResponse(res, 401, "INVALID_ACCESS_TOKEN", "Invalid access token.");

    const user = await User.findById(payload.id).lean();
    if (!user) return errorResponse(res, 401, "USER_NOT_FOUND", "User account no longer exists.");
    if (user.isActive === false) return errorResponse(res, 403, "ACCOUNT_DEACTIVATED", "Your account has been deactivated.");

    req.user = user;
    req.userId = user._id.toString();
    return next();
  } catch (error) {
    console.error("Authentication Middleware Error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Something went wrong.");
  }
}

/** Role check. Always reads the role from the database record, never from the token or the client. */
export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user?.role) return errorResponse(res, 401, "AUTHENTICATION_REQUIRED", "Authentication is required.");
    if (!allowedRoles.includes(req.user.role)) {
      return errorResponse(res, 403, "FORBIDDEN", "You do not have permission to perform this action.");
    }
    return next();
  };
}

/** Populates req.user when a valid, active session exists but never blocks the request. */
export async function optionalAuthenticate(req, res, next) {
  try {
    const token = readToken(req);
    if (token) {
      try {
        const payload = verifyAccessToken(token);
        if (payload?.id) {
          const user = await User.findById(payload.id).lean();
          if (user && user.isActive !== false) {
            req.user = user;
            req.userId = user._id.toString();
          }
        }
      } catch {
        /* anonymous */
      }
    }
  } catch {
    /* anonymous */
  }
  return next();
}
