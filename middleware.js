// ============================================================
//  middleware.js – CampusConnect
//  Developer : Mubarak Atheeb | NIM : 20250040223
//  University: Nusa Putra University
//  Project   : Midterm – REST API with ExpressJS
// ============================================================

// Simple development token (required as an Authorization header on DELETE)
const DEV_TOKEN = 'campusconnect-secret-token-2025';

// ─── 1. Logger middleware ─────────────────────────────────────
// Prints the HTTP method and URL of every incoming request.
const logger = (req, res, next) => {
  const ts = new Date().toISOString();
  console.log(`[${ts}]  ${req.method}  ${req.originalUrl}`);
  next();
};

// ─── 2. requireAuth middleware ────────────────────────────────
// Protects DELETE routes.
// The client must send:  Authorization: Bearer campusconnect-secret-token-2025
const requireAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({
      success: false,
      status : 401,
      error  : 'Unauthorized',
      message: 'Authorization header is missing. Provide: Authorization: Bearer <token>'
    });
  }

  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : authHeader.trim();

  if (token !== DEV_TOKEN) {
    return res.status(401).json({
      success: false,
      status : 401,
      error  : 'Unauthorized',
      message: 'Invalid token. Access denied.'
    });
  }

  next();
};

// ─── 3. notFound middleware ───────────────────────────────────
// Handles any URL that did not match a registered route → HTTP 404.
const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    status : 404,
    error  : 'Not Found',
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
};

// ─── 4. errorHandler middleware ───────────────────────────────
// MUST have exactly four parameters so Express recognises it
// as an error-handling middleware.
// MUST be registered last in index.js.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error('[ERROR]', err.message || err);

  const status = err.status || err.statusCode || 500;

  // Custom error response format used consistently (+2 bonus)
  res.status(status).json({
    success: false,
    status,
    error  : err.name || 'Error',
    message: err.message || 'An unexpected error occurred.'
  });
};

module.exports = { logger, requireAuth, notFound, errorHandler, DEV_TOKEN };
