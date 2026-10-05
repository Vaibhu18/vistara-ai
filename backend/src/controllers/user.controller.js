import User from "../models/user.model.js";
import Lead from "../models/lead.model.js";
import { safeRegex } from "../utils/regex.js";
import { successResponse, errorResponse } from "../utils/response.js";

const view = (u) => ({
  _id: u._id,
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  phone: u.phone || "",
  isActive: u.isActive,
  createdAt: u.createdAt,
});

export async function getAllEmployees(req, res) {
  try {
    const { page, limit, search, isActive } = req.validQuery;
    const filter = { role: "EMPLOYEE" };
    if (isActive) filter.isActive = isActive === "true";
    if (search) {
      const rx = safeRegex(search);
      filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
    }

    const [totalCount, employees] = await Promise.all([
      User.countDocuments(filter),
      User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    ]);

    // How many leads each listed employee currently owns (real numbers only)
    const counts = await Lead.aggregate([
      { $match: { assignedEmployee: { $in: employees.map((e) => e._id) } } },
      { $group: { _id: "$assignedEmployee", count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    return successResponse(res, 200, "Employees fetched successfully.", {
      employees: employees.map((e) => ({ ...view(e), assignedLeadsCount: countMap.get(String(e._id)) || 0 })),
      totalCount,
      page,
      totalPages: Math.max(1, Math.ceil(totalCount / limit)),
    });
  } catch (error) {
    console.error("Get employees error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to fetch employees.");
  }
}

/** Lightweight list of active employees for assignment dropdowns. */
export async function getAssignableEmployees(req, res) {
  try {
    const employees = await User.find({ role: "EMPLOYEE", isActive: true }).select("name email").sort({ name: 1 }).lean();
    return successResponse(res, 200, "Assignable employees fetched.", { employees });
  } catch {
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to fetch employees.");
  }
}

export async function createEmployee(req, res) {
  try {
    const { name, email, password, phone } = req.body;
    if (await User.exists({ email })) {
      return errorResponse(res, 409, "USER_ALREADY_EXISTS", "A user with this email already exists.");
    }
    const employee = await User.create({ name, email, password, role: "EMPLOYEE", phone, isActive: true });
    return successResponse(res, 201, "Employee created successfully.", { employee: view(employee) });
  } catch (error) {
    if (error?.code === 11000) return errorResponse(res, 409, "USER_ALREADY_EXISTS", "A user with this email already exists.");
    console.error("Create employee error:", error?.message);
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to create employee.");
  }
}

export async function toggleEmployeeStatus(req, res) {
  try {
    const employee = await User.findOne({ _id: req.params.id, role: "EMPLOYEE" });
    if (!employee) return errorResponse(res, 404, "USER_NOT_FOUND", "Employee not found.");

    employee.isActive = !employee.isActive;
    if (!employee.isActive) employee.refreshToken = undefined; // kill their session immediately
    await employee.save();

    return successResponse(res, 200, `Employee ${employee.isActive ? "activated" : "deactivated"}.`, { employee: view(employee) });
  } catch {
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to update employee status.");
  }
}

export async function updateEmployee(req, res) {
  try {
    const employee = await User.findOne({ _id: req.params.id, role: "EMPLOYEE" });
    if (!employee) return errorResponse(res, 404, "USER_NOT_FOUND", "Employee not found.");

    const { name, phone, password } = req.body;
    if (name !== undefined) employee.name = name;
    if (phone !== undefined) employee.phone = phone;
    if (password) {
      employee.password = password;
      employee.refreshToken = undefined; // force re-login with the new password
    }
    await employee.save();

    return successResponse(res, 200, "Employee updated successfully.", { employee: view(employee) });
  } catch {
    return errorResponse(res, 500, "INTERNAL_SERVER_ERROR", "Failed to update employee.");
  }
}


