import ENV from "../config/env.js";

function baseOptions() {
  const sameSite = ["lax", "strict", "none"].includes(ENV.COOKIE_SAME_SITE)
    ? ENV.COOKIE_SAME_SITE
    : (ENV.IS_PROD ? "none" : "lax");
  return {
    httpOnly: true,
    // SameSite=None is only accepted by browsers together with Secure.
    secure: ENV.IS_PROD || sameSite === "none",
    sameSite,
    path: "/",
    ...(sameSite === "none" && ENV.IS_PROD ? { partitioned: true } : {}),
  };
}

export function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie("accessToken", accessToken, { ...baseOptions(), maxAge: 24 * 60 * 60 * 1000 });
  if (refreshToken) {
    res.cookie("refreshToken", refreshToken, { ...baseOptions(), maxAge: 7 * 24 * 60 * 60 * 1000 });
  }
}

export function clearAuthCookies(res) {
  const options = baseOptions();
  res.clearCookie("accessToken", options);
  res.clearCookie("refreshToken", options);
}
