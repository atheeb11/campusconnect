// ============================================================
//  index.js – CampusConnect Entry Point
//  Developer : Mubarak Atheeb | NIM : 20250040223
//  University: Nusa Putra University
//  Project   : Midterm – REST API with ExpressJS
//
//  Middleware order (must be in this order):
//    1. express.json()   – parse request bodies
//    2. logger           – log every request
//    3. routes           – handle business logic
//    4. notFound         – catch unknown URLs → 404
//    5. errorHandler     – catch all errors (4 params, LAST)
// ============================================================

const express = require('express');

// ─── Middleware ───────────────────────────────────────────────
const { logger, notFound, errorHandler } = require('./middleware');

// ─── Routers ──────────────────────────────────────────────────
const clubsRouter  = require('./routes/clubs');
const eventsRouter = require('./routes/events');

const app  = express();
const PORT = 3000;

// ============================================================
//  GLOBAL MIDDLEWARE
// ============================================================

// Allow the API to read JSON request bodies (e.g. POST / PUT)
app.use(express.json());

// Log method + URL for every incoming request
app.use(logger);

// ============================================================
//  ROUTES
// ============================================================

// GET /  –  Welcome message (required by scoresheet, row 1)
app.get('/', (req, res) => {
  res.json({
    success   : true,
    status    : 200,
    message   : 'Welcome to CampusConnect – Student Club Management API',
    developer : 'Mubarak Atheeb',
    nim       : '20250040223',
    university: 'Nusa Putra University',
    theme     : 'Student Club Management',
    version   : '1.0.0',
    endpoints : {
      clubs: {
        'GET    /clubs'                  : 'List all clubs',
        'GET    /clubs/:id'              : 'Get one club (404 if unknown)',
        'POST   /clubs'                  : 'Add a new club (400 if fields missing)',
        'PUT    /clubs/:id'              : 'Update a club (404 if unknown)',
        'DELETE /clubs/:id'              : 'Delete a club (401 without token)',
        'GET    /clubs/category{/:name}' : 'Filter by category (optional param)',
        'GET    /clubs/search?name='     : 'Search clubs by name'
      },
      events: {
        'GET    /events'     : 'List all events',
        'GET    /events/:id' : 'Get one event (404 if unknown)',
        'POST   /events'     : 'Add a new event',
        'PUT    /events/:id' : 'Update an event',
        'DELETE /events/:id' : 'Delete an event (401 without token)'
      },
      wildcard: {
        'GET /files/*path': 'Returns the matched path as an array'
      }
    },
    auth: {
      header : 'Authorization',
      format : 'Bearer campusconnect-secret-token-2025',
      note   : 'Required only for DELETE requests'
    }
  });
});

// Mount routers at their base paths
app.use('/clubs',  clubsRouter);
app.use('/events', eventsRouter);

// ─── Named Wildcard Route (Express 5)  ────────────────────────
// GET /files/*path  →  returns the wildcard path as an array
// Example: GET /files/docs/api/v1  →  ["docs","api","v1"]
//
// In Express 5, named wildcards (*path) may return a string or
// an array depending on the router. We normalise both cases.
app.get('/files/*path', (req, res) => {
  // Express 5 may return an array for wildcard params
  const raw      = req.params.path;
  const rawPath  = Array.isArray(raw) ? raw.join('/') : (raw || '');
  const segments = rawPath ? rawPath.split('/') : [];

  res.json({
    success      : true,
    status       : 200,
    requestedPath: rawPath,
    pathSegments : segments
  });
});

// ============================================================
//  ERROR PIPELINE  –  must come AFTER all routes
// ============================================================

// 404 handler – catches any URL that did not match above
app.use(notFound);

// Global error handler – 4 parameters, registered last
app.use(errorHandler);

// ============================================================
//  START SERVER
// ============================================================
const server = app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════════════════╗');
  console.log('║       CampusConnect API  –  Server Started               ║');
  console.log('╠══════════════════════════════════════════════════════════╣');
  console.log('║  Developer  : Mubarak Atheeb                             ║');
  console.log('║  NIM        : 20250040223                                ║');
  console.log('║  University : Nusa Putra University                      ║');
  console.log('║  Theme      : Student Club Management                    ║');
  console.log('╠══════════════════════════════════════════════════════════╣');
  console.log(`║  Running at : http://localhost:${PORT}                       ║`);
  console.log('╚══════════════════════════════════════════════════════════╝');
  console.log('');
});

module.exports = { app, server };
