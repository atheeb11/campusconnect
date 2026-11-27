// ============================================================
//  routes/clubs.js  –  Club Management Router
//  Developer : Mubarak Atheeb | NIM : 20250040223
//  University: Nusa Putra University
//  Project   : Midterm – REST API with ExpressJS
// ============================================================

const express         = require('express');
const router          = express.Router();
const { requireAuth } = require('../middleware');

// ─── In-Memory Data Store ─────────────────────────────────────
// All club data lives here (no database).
let clubs = [
  {
    id         : 1,
    name       : 'AWS Student Builder Club',
    category   : 'Technology',
    university : 'Nusa Putra University',
    description: 'A community for students passionate about cloud computing with Amazon Web Services.',
    members    : 45,
    status     : 'active'
  },
  {
    id         : 2,
    name       : 'Google Developer Student Club',
    category   : 'Technology',
    university : 'Nusa Putra University',
    description: 'Google-supported club helping students grow their tech skills and build solutions.',
    members    : 60,
    status     : 'active'
  },
  {
    id         : 3,
    name       : 'Robotics Club',
    category   : 'Engineering',
    university : 'Nusa Putra University',
    description: 'Students designing and building robots for competitions and campus showcases.',
    members    : 30,
    status     : 'active'
  },
  {
    id         : 4,
    name       : 'Photography Club',
    category   : 'Arts',
    university : 'Nusa Putra University',
    description: 'Capturing campus life through creative photography and visual storytelling.',
    members    : 25,
    status     : 'active'
  },
  {
    id         : 5,
    name       : 'Sports Club',
    category   : 'Sports',
    university : 'Nusa Putra University',
    description: 'Promoting physical wellness and sportsmanship across all campus sports activities.',
    members    : 80,
    status     : 'active'
  }
];

// Auto-incrementing ID counter (starts after the 5 seed items)
let nextId = 6;

// ─── Helper: build a typed error ──────────────────────────────
const makeError = (message, status) => {
  const err    = new Error(message);
  err.status   = status;
  return err;
};

// ─── Validation: required fields for POST / PUT ───────────────
const REQUIRED = ['name', 'category', 'university', 'description', 'members', 'status'];

const validate = (body) => {
  if (!body || typeof body !== 'object') {
    throw makeError('Request body is required. Please send a JSON body.', 400);
  }
  const missing = REQUIRED.filter((f) => body[f] === undefined || body[f] === '');
  if (missing.length > 0) {
    throw makeError(`Missing required fields: ${missing.join(', ')}`, 400);
  }
  if (typeof body.members !== 'number' || body.members < 0) {
    throw makeError('"members" must be a non-negative number.', 400);
  }
};

// ============================================================
//  SPECIFIC / STATIC ROUTES  (must come before /:id)
// ============================================================

// ─── GET /clubs/search?name=<query>  (+3 bonus) ───────────────
router.get('/search', (req, res, next) => {
  const { name } = req.query;
  if (!name) {
    return next(makeError('Query parameter "name" is required. Example: /clubs/search?name=AWS', 400));
  }
  const results = clubs.filter((c) =>
    c.name.toLowerCase().includes(name.toLowerCase())
  );
  res.json({
    success: true,
    status : 200,
    query  : name,
    count  : results.length,
    data   : results
  });
});

// ─── GET /clubs/category{/:name}  (Express 5 optional param) ──
// Without :name → list all categories
// With    :name → filter clubs by that category
router.get('/category{/:name}', (req, res, next) => {
  const { name } = req.params;

  if (!name) {
    const categories = [...new Set(clubs.map((c) => c.category))];
    return res.json({
      success   : true,
      status    : 200,
      message   : 'All available club categories',
      categories
    });
  }

  const results = clubs.filter(
    (c) => c.category.toLowerCase() === name.toLowerCase()
  );

  if (results.length === 0) {
    return next(makeError(`No clubs found in category: "${name}"`, 404));
  }

  res.json({
    success : true,
    status  : 200,
    category: name,
    count   : results.length,
    data    : results
  });
});

// ============================================================
//  router.route() – collection:  GET /clubs  &  POST /clubs
// ============================================================
router
  .route('/')
  // GET /clubs – return all clubs
  .get((req, res) => {
    res.json({
      success: true,
      status : 200,
      count  : clubs.length,
      data   : clubs
    });
  })
  // POST /clubs – create a new club (HTTP 201 on success)
  .post((req, res, next) => {
    try {
      validate(req.body);
    } catch (err) {
      return next(err);
    }

    const { name, category, university, description, members, status } = req.body;
    const newClub = { id: nextId++, name, category, university, description, members, status };
    clubs.push(newClub);

    res.status(201).json({
      success: true,
      status : 201,
      message: 'Club created successfully.',
      data   : newClub
    });
  });

// ============================================================
//  router.route() – single item:  GET / PUT / DELETE /clubs/:id
// ============================================================
router
  .route('/:id')
  // GET /clubs/:id – async route; throws 404 when not found
  .get(async (req, res, next) => {
    try {
      const club = clubs.find((c) => c.id === parseInt(req.params.id, 10));
      if (!club) throw makeError(`Club with ID ${req.params.id} does not exist.`, 404);
      res.json({ success: true, status: 200, data: club });
    } catch (err) {
      next(err);
    }
  })
  // PUT /clubs/:id – async route; throws 404 when not found
  .put(async (req, res, next) => {
    try {
      const club = clubs.find((c) => c.id === parseInt(req.params.id, 10));
      if (!club) throw makeError(`Club with ID ${req.params.id} does not exist.`, 404);

      validate(req.body); // throws 400 on bad input

      const { name, category, university, description, members, status } = req.body;
      club.name        = name;
      club.category    = category;
      club.university  = university;
      club.description = description;
      club.members     = members;
      club.status      = status;

      res.json({ success: true, status: 200, message: 'Club updated successfully.', data: club });
    } catch (err) {
      next(err);
    }
  })
  // DELETE /clubs/:id – protected by requireAuth; async route
  .delete(requireAuth, async (req, res, next) => {
    try {
      const index = clubs.findIndex((c) => c.id === parseInt(req.params.id, 10));
      if (index === -1) throw makeError(`Club with ID ${req.params.id} does not exist.`, 404);

      const deleted = clubs.splice(index, 1)[0];
      res.json({ success: true, status: 200, message: 'Club deleted successfully.', data: deleted });
    } catch (err) {
      next(err);
    }
  });

module.exports = router;
