import Property from "../models/property.model.js";
import PropertyConfiguration from "../models/propertyConfiguration.model.js";
import { safeRegex } from "../utils/regex.js";
import { formatInr } from "../utils/inr.js";
import { successResponse, errorResponse } from "../utils/response.js";

const isStaff = (req) => Boolean(req.user);

/** Keep property.startingPrice equal to the cheapest configuration (single source of truth). */
async function syncStartingPrice(propertyId) {
  const cheapest = await PropertyConfiguration.findOne({ propertyId }).sort({ price: 1 }).lean();
  await Property.updateOne({ _id: propertyId }, { $set: { startingPrice: cheapest ? cheapest.price : 0 } });
}

export async function getAllProperties(req, res) {
  try {
    const { page, limit, search, city, status, configuration, minPrice, maxPrice, sort, scope } = req.validQuery;
    const filter = {};

    // Anonymous visitors only ever see ACTIVE (and SOLD_OUT is hidden from the listing too).
    if (!isStaff(req)) {
      filter.status = "ACTIVE";
    } else if (status) {
      filter.status = status;
    }

    // Builder or explicit "mine" scope filter
    if (req.user && (scope === "mine" || req.user.role === "BUILDER")) {
      filter.$or = [{ builder: req.user._id }, { createdBy: req.user._id }];
    }

    if (city) filter.city = safeRegex(city);
    if (search) {
      const rx = safeRegex(search);
      filter.$or = [{ siteName: rx }, { address: rx }, { city: rx }, { district: rx }];
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.startingPrice = {};
      if (minPrice !== undefined) filter.startingPrice.$gte = minPrice;
      if (maxPrice !== undefined) filter.startingPrice.$lte = maxPrice;
    }
    if (configuration) {
      const ids = await PropertyConfiguration.find({ type: safeRegex(configuration) }).distinct("propertyId");
      filter._id = { $in: ids };
    }

    const sortMap = { newest: { createdAt: -1 }, price_asc: { startingPrice: 1 }, price_desc: { startingPrice: -1 } };

    const [totalCount, properties] = await Promise.all([
      Property.countDocuments(filter),
      Property.find(filter).sort(sortMap[sort]).skip((page - 1) * limit).limit(limit).lean(),
    ]);

    const configs = await PropertyConfiguration.find({ propertyId: { $in: properties.map((p) => p._id) } })
      .sort({ price: 1 })
      .lean();
    const configMap = new Map();
    for (const c of configs) {
      const key = String(c.propertyId);
      if (!configMap.has(key)) configMap.set(key, []);
      configMap.get(key).push(c);
    }

    const result = properties.map((p) => {
      const { createdBy, ...rest } = p; // never leak staff identifiers on listings
      return { ...rest, configurations: configMap.get(String(p._id)) || [] };
    });

    return successResponse(res, 200, "Properties fetched successfully.", {
      properties: result,
      totalCount,
      page,
      totalPages: Math.max(1, Math.ceil(totalCount / limit)),
    });
  } catch (error) {
    console.error("Get Properties Error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to retrieve properties.");
  }
}

export async function getPropertyById(req, res) {
  try {
    const query = Property.findById(req.params.id);
    if (isStaff(req)) query.populate("createdBy", "name email");
    const property = await query.lean();

    // Hidden (INACTIVE) projects look like they do not exist for the public.
    if (!property || (!isStaff(req) && property.status === "INACTIVE")) {
      return errorResponse(res, 404, "PROPERTY_NOT_FOUND", "Property not found.");
    }
    if (!isStaff(req)) delete property.createdBy;

    const configurations = await PropertyConfiguration.find({ propertyId: property._id }).sort({ price: 1 }).lean();
    return successResponse(res, 200, "Property fetched successfully.", { property: { ...property, configurations } });
  } catch {
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to retrieve property.");
  }
}

export async function createProperty(req, res) {
  try {
    const property = await Property.create({ ...req.body, createdBy: req.user._id });
    return successResponse(res, 201, "Property created successfully.", { property });
  } catch (error) {
    console.error("Create Property Error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to create property.");
  }
}

export async function updateProperty(req, res) {
  try {
    // Enforce "available <= total" against stored values when only one of them is being changed.
    const current = await Property.findById(req.params.id).lean();
    if (!current) return errorResponse(res, 404, "PROPERTY_NOT_FOUND", "Property not found.");
    const total = req.body.totalUnits ?? current.totalUnits;
    const available = req.body.availableUnits ?? current.availableUnits;
    if (available > total) {
      return errorResponse(res, 400, "VALIDATION_ERROR", "Available units cannot exceed total units.");
    }

    const { startingPrice, createdBy, ...safe } = req.body; // derived / immutable fields can't be set by clients
    const property = await Property.findByIdAndUpdate(req.params.id, { $set: safe }, { new: true, runValidators: true })
      .populate("createdBy", "name email")
      .lean();
    return successResponse(res, 200, "Property updated successfully.", { property });
  } catch {
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to update property.");
  }
}

/** DELETE = deactivate (soft). Leads and conversations keep their reference. */
export async function deleteProperty(req, res) {
  try {
    const property = await Property.findByIdAndUpdate(req.params.id, { $set: { status: "INACTIVE" } }, { new: true }).lean();
    if (!property) return errorResponse(res, 404, "PROPERTY_NOT_FOUND", "Property not found.");
    return successResponse(res, 200, "Property deactivated successfully.", { property });
  } catch {
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to deactivate property.");
  }
}

/* ===================== CONFIGURATIONS ===================== */

export async function getConfigurations(req, res) {
  try {
    const property = await Property.findById(req.params.id).select("status").lean();
    if (!property || (!isStaff(req) && property.status === "INACTIVE")) {
      return errorResponse(res, 404, "PROPERTY_NOT_FOUND", "Property not found.");
    }
    const configurations = await PropertyConfiguration.find({ propertyId: req.params.id }).sort({ price: 1 }).lean();
    return successResponse(res, 200, "Configurations fetched.", { configurations });
  } catch {
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to fetch configurations.");
  }
}

export async function createConfiguration(req, res) {
  try {
    const property = await Property.findById(req.params.id).select("_id").lean();
    if (!property) return errorResponse(res, 404, "PROPERTY_NOT_FOUND", "Property not found.");

    const configuration = await PropertyConfiguration.create({
      ...req.body,
      propertyId: property._id,
      priceDisplay: req.body.priceDisplay || formatInr(req.body.price),
    });
    await syncStartingPrice(property._id);
    return successResponse(res, 201, "Configuration added successfully.", { configuration });
  } catch (error) {
    console.error("Create configuration error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to add configuration.");
  }
}

export async function updateConfiguration(req, res) {
  try {
    const { id, configId } = req.params;
    const current = await PropertyConfiguration.findOne({ _id: configId, propertyId: id }).lean();
    if (!current) return errorResponse(res, 404, "CONFIG_NOT_FOUND", "Configuration not found for this property.");

    const total = req.body.totalUnits ?? current.totalUnits;
    const available = req.body.availableUnits ?? current.availableUnits;
    if (available > total) return errorResponse(res, 400, "VALIDATION_ERROR", "Available units cannot exceed total units.");

    const update = { ...req.body };
    // Re-derive the display price whenever the numeric price changes without an explicit display value.
    if (req.body.price !== undefined && req.body.priceDisplay === undefined) update.priceDisplay = formatInr(req.body.price);

    const configuration = await PropertyConfiguration.findOneAndUpdate({ _id: configId, propertyId: id }, { $set: update }, { new: true, runValidators: true }).lean();
    await syncStartingPrice(id);
    return successResponse(res, 200, "Configuration updated successfully.", { configuration });
  } catch {
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to update configuration.");
  }
}

export async function deleteConfiguration(req, res) {
  try {
    const { id, configId } = req.params;
    const removed = await PropertyConfiguration.findOneAndDelete({ _id: configId, propertyId: id });
    if (!removed) return errorResponse(res, 404, "CONFIG_NOT_FOUND", "Configuration not found for this property.");
    await syncStartingPrice(id);
    return successResponse(res, 200, "Configuration deleted successfully.");
  } catch {
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to delete configuration.");
  }
}
