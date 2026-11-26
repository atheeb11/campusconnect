# CampusConnect – Student Club Management API

> **Midterm Project – REST API with ExpressJS**

---

## 👤 Developer Information

| Field        | Detail                        |
|--------------|-------------------------------|
| **Name**     | Mubarak Atheeb                |
| **NIM**      | 20250040223                   |
| **University** | Nusa Putra University       |
| **Theme**    | Student Club Management       |
| **Resource** | `/clubs`  (bonus: `/events`)  |

---

## 📋 Project Description

**CampusConnect** is a RESTful API that manages student clubs and their events at Nusa Putra University.  
It is built with **Node.js** and **Express.js v5**, using in-memory JavaScript arrays as the data store (no database).  
The API supports full CRUD, search, category filtering, token-based auth, and proper error handling.

---

## 🛠 Technology Stack

| Technology     | Detail              |
|----------------|---------------------|
| Runtime        | Node.js ≥ 18.x      |
| Framework      | Express.js ^5.1.0   |
| Language       | JavaScript (CommonJS)|
| Dev dependency | Nodemon ^3.1.0      |
| Data store     | In-memory arrays    |

---

## 📁 Project Structure

```
CampusConnect/
├── index.js          ← starts the server: middleware → routes → 404 → error handler
├── middleware.js     ← logger, requireAuth, notFound, errorHandler
├── routes/
│   ├── clubs.js      ← main resource routes + data array
│   └── events.js     ← bonus resource routes + data array
├── package.json
├── README.md
└── screenshots/      ← Postman screenshots for every route
```

---

## ⚙️ Installation

```bash
# Navigate into the project folder
cd CampusConnect

# Install dependencies (Express 5 + nodemon)
npm install
```

---

## 🚀 How to Run the Server

```bash
# Development mode (auto-reload on file change)
npm run dev

# Production mode
npm start
```

The server starts at: **http://localhost:3000**

You will see:
```
╔══════════════════════════════════════════════════════════╗
║       CampusConnect API  –  Server Started               ║
║  Developer  : Mubarak Atheeb                             ║
║  NIM        : 20250040223                                ║
║  University : Nusa Putra University                      ║
║  Running at : http://localhost:3000                      ║
╚══════════════════════════════════════════════════════════╝
```

---

## 📡 List of Routes

### Core Routes (required by scoresheet)

| No | Method   | Path                        | What it does                                      | Success Code |
|----|----------|-----------------------------|---------------------------------------------------|:---:|
| 1  | GET      | `/`                         | Welcome message with developer name & theme       | 200 |
| 2  | GET      | `/clubs`                    | List all clubs                                    | 200 |
| 3  | GET      | `/clubs/:id`                | Get one club; unknown id returns 404              | 200 |
| 4  | POST     | `/clubs`                    | Add a new club; missing field returns 400         | 201 |
| 5  | PUT      | `/clubs/:id`                | Update a club; unknown id returns 404             | 200 |
| 6  | DELETE   | `/clubs/:id`                | Delete a club; needs auth header, else 401        | 200 |
| 7  | GET      | `/clubs/category{/:name}`   | Filter by category (optional param)               | 200 |
| 8  | GET      | `/files/*path`              | Show wildcard path as an array                    | 200 |
| 9  | GET      | *any unknown URL*           | Returns 404 from notFound handler                 | 404 |

### Bonus Routes

| No | Method   | Path                        | What it does                       | Bonus |
|----|----------|-----------------------------|------------------------------------|:-----:|
| B1 | GET      | `/clubs/search?name=`       | Search clubs by name (query param) | +3    |
| B2 | GET      | `/events`                   | List all events                    | +5    |
| B3 | GET      | `/events/:id`               | Get one event                      | +5    |
| B4 | POST     | `/events`                   | Create an event                    | +5    |
| B5 | PUT      | `/events/:id`               | Update an event                    | +5    |
| B6 | DELETE   | `/events/:id`               | Delete an event (auth required)    | +5    |
| B7 | *all*    | Consistent error format     | Same `{success,status,error,message}` on every error | +2 |

---

## 🔐 Authorization

DELETE routes are protected. Add the following header:

```
Authorization: Bearer campusconnect-secret-token-2025
```

Without the header → **HTTP 401 Unauthorized**  
With the correct token → **HTTP 200 OK**

---

## 📝 Example Request Bodies

### POST /clubs
```json
{
  "name": "Cyber Security Club",
  "category": "Technology",
  "university": "Nusa Putra University",
  "description": "Ethical hacking and cybersecurity awareness.",
  "members": 20,
  "status": "active"
}
```

### PUT /clubs/1
```json
{
  "name": "AWS Student Builder Club",
  "category": "Technology",
  "university": "Nusa Putra University",
  "description": "Updated description.",
  "members": 55,
  "status": "active"
}
```

### POST /events
```json
{
  "name": "Hackathon 2025",
  "clubId": 1,
  "location": "Main Auditorium",
  "date": "2025-08-20",
  "participants": 90,
  "status": "upcoming"
}
```

---

## ⚠️ Error Response Format

All errors use the **same custom format** (+2 bonus):

```json
{
  "success": false,
  "status": 404,
  "error": "Error",
  "message": "Club with ID 99 does not exist."
}
```

| Status | Trigger                                       |
|--------|-----------------------------------------------|
| 200    | Successful GET / PUT / DELETE                 |
| 201    | Successful POST (resource created)            |
| 400    | Missing or invalid field in request body      |
| 401    | Missing or wrong Authorization header         |
| 404    | Resource ID not found, or unknown URL         |
| 500    | Unexpected server error                       |

---

## 🧪 Postman Testing Checklist

| # | Test                              | Method   | URL                                    | Expected |
|---|-----------------------------------|----------|----------------------------------------|:--------:|
| 1 | Welcome                           | GET      | `http://localhost:3000/`               | 200      |
| 2 | All clubs                         | GET      | `http://localhost:3000/clubs`          | 200      |
| 3 | Club by ID                        | GET      | `http://localhost:3000/clubs/1`        | 200      |
| 4 | Unknown club ID                   | GET      | `http://localhost:3000/clubs/999`      | **404**  |
| 5 | Create club (valid body)          | POST     | `http://localhost:3000/clubs`          | **201**  |
| 6 | Create club (empty body)          | POST     | `http://localhost:3000/clubs`          | **400**  |
| 7 | Update club                       | PUT      | `http://localhost:3000/clubs/1`        | 200      |
| 8 | Delete (no token)                 | DELETE   | `http://localhost:3000/clubs/1`        | **401**  |
| 9 | Delete (with token)               | DELETE   | `http://localhost:3000/clubs/1`        | 200      |
| 10| List categories                   | GET      | `http://localhost:3000/clubs/category` | 200      |
| 11| Filter by category                | GET      | `http://localhost:3000/clubs/category/Technology` | 200 |
| 12| Search clubs                      | GET      | `http://localhost:3000/clubs/search?name=AWS` | 200 |
| 13| Wildcard path                     | GET      | `http://localhost:3000/files/docs/api` | 200      |
| 14| Unknown URL                       | GET      | `http://localhost:3000/unknown`        | **404**  |
| 15| All events                        | GET      | `http://localhost:3000/events`         | 200      |
| 16| Create event                      | POST     | `http://localhost:3000/events`         | **201**  |
| 17| Delete event (no token)           | DELETE   | `http://localhost:3000/events/1`       | **401**  |
| 18| Delete event (with token)         | DELETE   | `http://localhost:3000/events/1`       | 200      |

---

## 📄 License

ISC – Mubarak Atheeb, 2025
