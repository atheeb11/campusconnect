// ============================================================
//  routes/events.js  –  Event Management Router  (+5 bonus)
//  Developer : Mubarak Atheeb | NIM : 20250040223
//  University: Nusa Putra University
//  Project   : Midterm – REST API with ExpressJS
// ============================================================

const express         = require('express');
const router          = express.Router();
const { requireAuth } = require('../middleware');

// ─── In-Memory Data Store ─────────────────────────────────────
let events = [
  {
    id          : 1,
    name        : 'AWS Cloud Day Workshop',
    clubId      : 1,
    location    : 'Auditorium A, Nusa Putra University',
    date        : '2025-03-15',
    participants: 50,
    status      : 'completed'
  },
  {
    id          : 2,
    name        : 'Google I/O Extended Campus',
    clubId      : 2,
    location    : 'Lab Building, Room 301',
    date        : '2025-04-20',
    participants: 70,
    status      : 'upcoming'
  },
  {
    id          : 3,
    name        : 'Robotics Battle Competition',
    clubId      : 3,
    location    : 'Engineering Hall',
    date        : '2025-05-10',
    participants: 40,
    status      : 'upcoming'
  },
  {
    id          : 4,
    name        : 'Photography Exhibition',
    clubId      : 4,
    location    : 'Campus Gallery',
    date        : '2025-06-01',
    participants: 100,
    status      : 'planning'
  },
  {
    id          : 5,
    name        : 'Inter-Campus Sports Tournament',
    clubId      : 5,
    location    : 'Main Stadium',
    date        : '2025-07-15',
    participants: 200,
    status      : 'planning'
  }
];

let nextId = 6;

// ─── Helper: build a typed error ──────────────────────────────
const makeError = (message, status) => {
  const err  = new Error(message);
  err.status = status;
  return err;
};

// ─── Validation ───────────────────────────────────────────────
const REQUIRED = ['name', 'clubId', 'location', 'date', 'participants', 'status'];

const validate = (body) => {
  if (!body || typeof body !== 'object') {
    throw makeError('Request body is required. Please send a JSON body.', 400);
  }
  const missing = REQUIRED.filter((f) => body[f] === undefined || body[f] === '');
  if (missing.length > 0) {
    throw makeError(`Missing required fields: ${missing.join(', ')}`, 400);
  }
  if (typeof body.participants !== 'number' || body.participants < 0) {
    throw makeError('"participants" must be a non-negative number.', 400);
  }
};

// ============================================================
//  router.route() – collection:  GET /events  &  POST /events
// ============================================================
router
  .route('/')
  .get((req, res) => {
    res.json({ success: true, status: 200, count: events.length, data: events });
  })
  .post((req, res, next) => {
    try {
      validate(req.body);
    } catch (err) {
      return next(err);
    }
    const { name, clubId, location, date, participants, status } = req.body;
    const newEvent = { id: nextId++, name, clubId, location, date, participants, status };
    events.push(newEvent);
    res.status(201).json({ success: true, status: 201, message: 'Event created successfully.', data: newEvent });
  });

// ============================================================
//  router.route() – single item:  GET / PUT / DELETE /events/:id
// ============================================================
router
  .route('/:id')
  .get(async (req, res, next) => {
    try {
      const event = events.find((e) => e.id === parseInt(req.params.id, 10));
      if (!event) throw makeError(`Event with ID ${req.params.id} does not exist.`, 404);
      res.json({ success: true, status: 200, data: event });
    } catch (err) {
      next(err);
    }
  })
  .put(async (req, res, next) => {
    try {
      const event = events.find((e) => e.id === parseInt(req.params.id, 10));
      if (!event) throw makeError(`Event with ID ${req.params.id} does not exist.`, 404);

      validate(req.body); // throws 400 on bad input

      const { name, clubId, location, date, participants, status } = req.body;
      event.name         = name;
      event.clubId       = clubId;
      event.location     = location;
      event.date         = date;
      event.participants = participants;
      event.status       = status;

      res.json({ success: true, status: 200, message: 'Event updated successfully.', data: event });
    } catch (err) {
      next(err);
    }
  })
  .delete(requireAuth, async (req, res, next) => {
    try {
      const index = events.findIndex((e) => e.id === parseInt(req.params.id, 10));
      if (index === -1) throw makeError(`Event with ID ${req.params.id} does not exist.`, 404);

      const deleted = events.splice(index, 1)[0];
      res.json({ success: true, status: 200, message: 'Event deleted successfully.', data: deleted });
    } catch (err) {
      next(err);
    }
  });

module.exports = router;
