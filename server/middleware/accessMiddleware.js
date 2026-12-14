// Demonstration-only role selection. Replace this header with verified JWT/session roles in production.
module.exports = function accessMiddleware(req, _res, next) {
  const role = String(req.header("X-Access-Role") || "employee").toLowerCase();
  req.accessRole = role === "admin" ? "admin" : "employee";
  next();
};
