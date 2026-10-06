import crypto from "crypto";
import PropertyListingRequest from "../models/propertyListingRequest.model.js";
import User from "../models/user.model.js";
import Property from "../models/property.model.js";
import { safeRegex } from "../utils/regex.js";
import { successResponse, errorResponse } from "../utils/response.js";

/** Generate a clean, secure temporary password (e.g. Vistara#7k9m2) */
function generateTemporaryPassword() {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  let random = "";
  for (let i = 0; i < 6; i++) {
    random += chars.charAt(crypto.randomInt(0, chars.length));
  }
  return `Vistara#${random}`;
}

/**
 * Public: Submit a "List Your Property" request
 */
export async function createListingRequest(req, res) {
  try {
    const payload = req.body;

    // Check for existing pending request from the same email
    const existing = await PropertyListingRequest.findOne({
      email: payload.email.toLowerCase(),
      status: "PENDING",
    }).lean();

    if (existing) {
      return errorResponse(
        res,
        409,
        "APPLICATION_ALREADY_PENDING",
        "An active listing request for this email is already under review. Our team will contact you shortly."
      );
    }

    const request = await PropertyListingRequest.create({
      ...payload,
      email: payload.email.toLowerCase(),
      status: "PENDING",
    });

    return successResponse(res, 201, "Listing request submitted successfully.", {
      requestId: request._id,
      developerName: request.developerName,
      status: request.status,
    });
  } catch (error) {
    console.error("Create Listing Request Error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to submit property listing request.");
  }
}

/**
 * Admin: View all listing requests with pagination and filters
 */
export async function getAllListingRequests(req, res) {
  try {
    const { page, limit, search, status, city } = req.validQuery;
    const filter = {};

    if (status) filter.status = status;
    if (city) filter.city = safeRegex(city);
    if (search) {
      const rx = safeRegex(search);
      filter.$or = [
        { developerName: rx },
        { contactPerson: rx },
        { email: rx },
        { phone: rx },
        { reraNumber: rx },
        { projectName: rx },
      ];
    }

    const [totalCount, pendingCount, requests] = await Promise.all([
      PropertyListingRequest.countDocuments(filter),
      PropertyListingRequest.countDocuments({ status: "PENDING" }),
      PropertyListingRequest.find(filter)
        .populate("reviewedBy", "name email")
        .populate("createdUser", "name email phone isActive")
        .populate("createdProperty", "siteName startingPrice status")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
    ]);

    return successResponse(res, 200, "Listing requests retrieved successfully.", {
      requests,
      totalCount,
      pendingCount,
      page,
      totalPages: Math.max(1, Math.ceil(totalCount / limit)),
    });
  } catch (error) {
    console.error("Get Listing Requests Error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to retrieve listing requests.");
  }
}

/**
 * Admin: Get single listing request by ID
 */
export async function getListingRequestById(req, res) {
  try {
    const request = await PropertyListingRequest.findById(req.params.id)
      .populate("reviewedBy", "name email")
      .populate("createdUser", "name email phone isActive")
      .populate("createdProperty", "siteName address city startingPrice status")
      .lean();

    if (!request) {
      return errorResponse(res, 404, "REQUEST_NOT_FOUND", "Listing request not found.");
    }

    return successResponse(res, 200, "Listing request retrieved successfully.", { request });
  } catch {
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to retrieve listing request.");
  }
}

/**
 * Admin: Approve a listing request, provision BUILDER user account, and create/link Property
 */
export async function approveListingRequest(req, res) {
  try {
    const request = await PropertyListingRequest.findById(req.params.id);
    if (!request) {
      return errorResponse(res, 404, "REQUEST_NOT_FOUND", "Listing request not found.");
    }

    if (request.status === "APPROVED") {
      return errorResponse(res, 400, "ALREADY_APPROVED", "This listing request has already been approved.");
    }

    const assignedPassword = req.body.password?.trim() || generateTemporaryPassword();
    const userEmail = request.email.toLowerCase();

    // Check if user already exists
    let user = await User.findOne({ email: userEmail });
    let isNewUser = false;

    if (!user) {
      user = await User.create({
        name: request.contactPerson,
        email: userEmail,
        password: assignedPassword,
        role: "BUILDER",
        phone: request.phone,
        companyName: request.developerName,
        reraNumber: request.reraNumber,
        isActive: true,
      });
      isNewUser = true;
    } else {
      // User exists: update role to BUILDER if not ADMIN, update password
      if (user.role !== "ADMIN") {
        user.role = "BUILDER";
      }
      user.password = assignedPassword;
      user.companyName = request.developerName || user.companyName;
      user.reraNumber = request.reraNumber || user.reraNumber;
      user.isActive = true;
      user.refreshToken = undefined;
      await user.save();
    }

    // Auto-create property linked to this builder
    const siteTitle =
      request.projectName?.trim() ||
      `${request.developerName} ${request.city}`;

    const property = await Property.create({
      siteName: siteTitle,
      tagline: `${request.projectType} in ${request.city}`,
      description: request.message || `${request.developerName} development in ${request.city}.`,
      address: `${request.city}, Maharashtra`,
      city: request.city,
      state: "Maharashtra",
      startingPrice: request.estimatedStartingPrice || 0,
      reraNumber: request.reraNumber,
      builder: user._id,
      createdBy: req.user._id,
      status: "ACTIVE",
    });

    // Mark request as approved
    request.status = "APPROVED";
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    request.createdUser = user._id;
    request.createdProperty = property._id;
    await request.save();

    return successResponse(res, 200, "Listing request approved and builder portal access granted.", {
      requestId: request._id,
      status: request.status,
      property: {
        id: property._id,
        siteName: property.siteName,
        city: property.city,
      },
      credentials: {
        email: user.email,
        temporaryPassword: assignedPassword,
        isNewUser,
        role: user.role,
        loginUrl: "/login",
      },
    });
  } catch (error) {
    console.error("Approve Listing Request Error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to approve listing request.");
  }
}

/**
 * Admin: Reject a listing request
 */
export async function rejectListingRequest(req, res) {
  try {
    const request = await PropertyListingRequest.findById(req.params.id);
    if (!request) {
      return errorResponse(res, 404, "REQUEST_NOT_FOUND", "Listing request not found.");
    }

    if (request.status === "APPROVED") {
      return errorResponse(res, 400, "CANNOT_REJECT_APPROVED", "Cannot reject a request that has already been approved.");
    }

    request.status = "REJECTED";
    request.rejectionReason = req.body.reason;
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    await request.save();

    return successResponse(res, 200, "Listing request rejected.", {
      requestId: request._id,
      status: request.status,
      rejectionReason: request.rejectionReason,
    });
  } catch (error) {
    console.error("Reject Listing Request Error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to reject listing request.");
  }
}
