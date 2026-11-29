const isProduction = process.env.NODE_ENV === "production";

// The frontend (Vercel) and API (Render) are on different domains in production,
// so the cookie must be SameSite=None + Secure there. Locally Lax works over http.
export const jwtCookieOptions = {
  httpOnly: true,
  sameSite: isProduction ? "none" : "lax",
  secure: isProduction,
};

export const jwtCookieMaxAge = 7 * 24 * 60 * 60 * 1000;
