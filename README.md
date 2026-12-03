# EventHive API

Backend for an event and ticket booking platform. Organizers create and manage events, attendees browse and book tickets, and seat inventory is kept consistent with PostgreSQL transactions.

- **Live URL:** `https://eventhive-api-nine-rho.vercel.app/`
- **Interview video:** `https://drive.google.com/file/d/1kmEhilYRc5LQD-6k9qfiHmz3AOJGVoJQ/view?usp=drive_link`

## Tech stack

- Node.js 22+ and TypeScript (strict mode)
- Express 5
- PostgreSQL with the native `pg` driver (raw, parameterized SQL, no ORM)
- `bcrypt` for password hashing, `jsonwebtoken` for auth
- `zod` for request validation
- Centralized error handling with a custom `AppError` class

## Project structure

```text
src/
├── app.ts                         Express app, routes, error handlers
├── server.ts                      Starts the DB and HTTP server
├── config/
│   ├── env.ts                     Loads and checks environment variables
│   └── db.ts                      pg Pool and table creation
├── middleware/
│   ├── auth.middleware.ts         JWT verification and role checks
│   ├── validate.middleware.ts     Zod validation for body, params, query
│   └── error.middleware.ts        404 handler and global error handler
├── types/
│   ├── index.ts                   Roles and AuthUser type
│   └── express.d.ts               Adds req.user to Express Request
├── utils/
│   ├── AppError.ts
│   ├── sendResponse.ts
│   ├── getAuthUser.ts
│   ├── validators.ts              Shared :id param schema
│   └── withTransaction.ts         BEGIN / COMMIT / ROLLBACK helper
└── modules/
    ├── auth/                      route → controller → service + validation
    ├── event/
    └── booking/
```

## Getting started

```bash
git clone https://github.com/SamiaMahim/eventhive-api.git
cd eventhive-api
npm install
cp .env.example .env
npm run dev
```

Tables are created automatically on startup.

### Environment variables

```env
PORT=5000
DATABASE_URL=postgresql://user:password@host:5432/eventhive?sslmode=require
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
```

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start with auto-reload |
| `npm start` | Start the server |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |

## Database schema

**users**: `id`, `name`, `email` (unique), `password` (bcrypt hash), `role` (`attendee` or `organizer`, default `attendee`), `created_at`, `updated_at`

**events**: `id`, `title`, `description`, `category`, `date`, `location`, `total_seats` (> 0), `available_seats` (0 to `total_seats`), `price` (`NUMERIC(10,2)`, ≥ 0), `organizer_id` → `users.id`, `created_at`, `updated_at`

**bookings**: `id`, `event_id` → `events.id` (cascade delete), `attendee_id` → `users.id`, `tickets_booked` (> 0), `total_price` (`NUMERIC(10,2)`), `status` (`confirmed` or `cancelled`, default `confirmed`), `created_at`, `updated_at`

All rules are enforced in the database with `NOT NULL`, `UNIQUE`, `CHECK` and foreign key constraints, as well as in the application.

## Authentication

Send the token from login in the `Authorization` header. Both forms work:

```
Authorization: Bearer <JWT_TOKEN>
Authorization: <JWT_TOKEN>
```

The JWT payload is `{ "id": <user id>, "role": "<role>" }`.

## API endpoints

Base URL: `/api/v1`

| # | Method | Path | Access |
| --- | --- | --- | --- |
| 1 | POST | `/auth/signup` | Public |
| 2 | POST | `/auth/login` | Public |
| 3 | POST | `/events` | Organizer |
| 4 | GET | `/events?search=` | Public |
| 5 | GET | `/events/:id` | Public |
| 6 | PATCH | `/events/:id` | Organizer who owns the event |
| 7 | DELETE | `/events/:id` | Organizer who owns the event |
| 8 | POST | `/bookings` | Attendee or organizer |
| 9 | GET | `/bookings` | Any logged-in user |
| 10 | PATCH | `/bookings/:id/cancel` | Owner of the booking |

### 1. Sign up

`POST /api/v1/auth/signup`

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional and defaults to `attendee`.

**201 Created**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

Errors: `400` validation · `409` email already registered

### 2. Log in

`POST /api/v1/auth/login`

```json
{ "email": "sarah@eventhive.com", "password": "securePassword123" }
```

**200 OK**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { "id": 1, "name": "Sarah Connor", "email": "sarah@eventhive.com", "role": "organizer" }
  }
}
```

Errors: `400` validation · `401` invalid email or password

### 3. Create event

`POST /api/v1/events` (organizer)

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

**201 Created**: returns the event with `available_seats` equal to `total_seats` and `organizer_id` taken from the token.

Errors: `400` validation · `401` · `403` not an organizer

### 4. Get all events

`GET /api/v1/events` or `GET /api/v1/events?search=TypeScript`

`search` does a case-insensitive partial match on `title` or `description`. Results are newest first.

**200 OK**: `"data": [ ...events ]` (empty array when nothing matches)

### 5. Get single event

`GET /api/v1/events/:id`

**200 OK**: the event plus a nested `organizer` object `{ id, name, email }`.

Errors: `400` invalid id · `404` not found

### 6. Update event

`PATCH /api/v1/events/:id` (owner organizer)

Send any of `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` (at least one).

```json
{ "title": "TypeScript Masterclass", "total_seats": 60 }
```

When `total_seats` changes, `available_seats` becomes `new total_seats - confirmed tickets sold`. If that would be negative the request is rejected with `400`. Changing `price` does not affect existing bookings.

**200 OK**: the updated event.

Errors: `400` validation / empty body / seats below tickets sold · `401` · `403` not the owner · `404` not found

### 7. Delete event

`DELETE /api/v1/events/:id` (owner organizer)

Blocked with `400` while the event has confirmed bookings. Cancelled bookings are deleted with the event.

**200 OK**

```json
{ "success": true, "message": "Event deleted successfully", "data": null }
```

Errors: `400` has confirmed bookings · `401` · `403` not the owner · `404` not found

### 8. Book tickets

`POST /api/v1/bookings`

```json
{ "event_id": 1, "tickets_booked": 2 }
```

Checks, in order: event exists (`404`), caller is not the event's organizer (`403`), event has not started (`400`), enough seats (`400`). Then `total_price = price × tickets_booked`, seats are decremented and the booking is saved as `confirmed`, all in one transaction.

**201 Created**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

### 9. Get my bookings

`GET /api/v1/bookings`

**200 OK**: the caller's bookings, newest first.

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": { "id": 1, "title": "TypeScript Masterclass", "date": "2026-12-10T10:00:00.000Z", "location": "Dhaka Tech Hub" },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

### 10. Cancel booking

`PATCH /api/v1/bookings/:id/cancel`

Checks, in order: booking exists (`404`), caller owns it (`403`), not already cancelled (`409`), event has not started (`400`). Seats are returned to the event in the same transaction.

**200 OK**: the booking with `"status": "cancelled"`.

## Error format

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

Business-rule errors return only `success` and `message`. Stack traces and SQL errors are never sent to the client.

| Code | When |
| --- | --- |
| 400 | Validation failure, bad id, sold out, event already passed, seats below sold, delete blocked |
| 401 | Missing, invalid or expired token; wrong login |
| 403 | Wrong role, booking own event, touching another user's resource |
| 404 | Event, booking or route not found |
| 409 | Email already registered, booking already cancelled |
| 500 | Unexpected server error |

## Deployment

- **API:** Render (build command `npm install`, start command `npm start`)
- **Database:** NeonDB / Supabase / Aiven. Use the connection string with `sslmode=require` as `DATABASE_URL`.
