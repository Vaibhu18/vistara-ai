import User from "../models/user.model.js";
import { clearAuthCookies, setAuthCookies } from "../utils/cookie.js";
import { createAccessToken, createRefreshToken, verifyRefreshToken, hashToken } from "../utils/jwt.js";
import { validatePassword } from "../utils/bcrypt.js";
import { successResponse, errorResponse } from "../utils/response.js";

// A valid bcrypt hash used to burn the same time when the email does not exist (prevents user enumeration by timing).
const DUMMY_HASH = "$2a$10$CwTycUXWue0Thq9StjUM0uJ8.mXG0LpGaHbXyqWm0cj4Kz8nY5nHe";

const publicUser = (user) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone || "",
  isActive: user.isActive,
  createdAt: user.createdAt,
});

async function issueSession(res, user) {
  const accessToken = createAccessToken({ id: String(user._id), role: user.role });
  const refreshToken = createRefreshToken({ id: String(user._id) });
  await User.updateOne({ _id: user._id }, { $set: { refreshToken: hashToken(refreshToken) } });
  setAuthCookies(res, accessToken, refreshToken);
}

export async function loginUser(req, res) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      await validatePassword(password, DUMMY_HASH).catch(() => false);
      return errorResponse(res, 401, "INVALID_CREDENTIALS", "Invalid email or password.");
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return errorResponse(res, 401, "INVALID_CREDENTIALS", "Invalid email or password.");
    // Only reveal "deactivated" after the password was proven correct.
    if (user.isActive === false) return errorResponse(res, 403, "ACCOUNT_DEACTIVATED", "Your account has been deactivated.");

    await issueSession(res, user);
    return successResponse(res, 200, "Logged in successfully.", { user: publicUser(user) });
  } catch (error) {
    console.error("Login Error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Login failed.");
  }
}

export async function refreshAccessToken(req, res) {
  try {
    const incoming = req.cookies?.refreshToken;
    if (!incoming) return errorResponse(res, 401, "REFRESH_TOKEN_REQUIRED", "Refresh token is missing.");

    let payload;
    try {
      payload = verifyRefreshToken(incoming);
    } catch {
      return errorResponse(res, 403, "INVALID_REFRESH_TOKEN", "Refresh token expired or invalid.");
    }

    const user = await User.findById(payload.id).select("+refreshToken");
    if (!user || !user.refreshToken || user.refreshToken !== hashToken(incoming)) {
      return errorResponse(res, 403, "INVALID_REFRESH_TOKEN", "Invalid refresh token.");
    }
    if (user.isActive === false) return errorResponse(res, 403, "ACCOUNT_DEACTIVATED", "Your account has been deactivated.");

    await issueSession(res, user);
    return successResponse(res, 200, "Token refreshed successfully.");
  } catch {
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Token refresh failed.");
  }
}

export async function logoutUser(req, res) {
  try {
    if (req.user?._id) await User.updateOne({ _id: req.user._id }, { $unset: { refreshToken: 1 } });
  } catch {
    /* still clear cookies */
  }
  clearAuthCookies(res);
  return successResponse(res, 200, "Logged out successfully.");
}

export async function getAuthUser(req, res) {
  return successResponse(res, 200, "User authentication verified.", { user: publicUser(req.user) });
}

export async function updateProfile(req, res) {
  try {
    const update = {};
    if (req.body.name !== undefined) update.name = req.body.name;
    if (req.body.phone !== undefined) update.phone = req.body.phone;
    await User.updateOne({ _id: req.user._id }, { $set: update }, { runValidators: true });
    const user = await User.findById(req.user._id).lean();
    return successResponse(res, 200, "Profile updated successfully.", { user: publicUser(user) });
  } catch (error) {
    console.error("Update profile error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to update profile.");
  }
}

export async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select("+password");
    if (!user || !(await user.comparePassword(currentPassword))) {
      return errorResponse(res, 400, "INVALID_CURRENT_PASSWORD", "Your current password is incorrect.");
    }
    if (currentPassword === newPassword) {
      return errorResponse(res, 400, "PASSWORD_UNCHANGED", "New password must be different from the current password.");
    }
    user.password = newPassword; // hashed by the model's pre-save hook
    await user.save();
    await issueSession(res, user); // rotates refresh token, signs out other devices
    return successResponse(res, 200, "Password changed successfully.");
  } catch (error) {
    console.error("Change password error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to change password.");
  }
}

