# EventHive API

An event & ticket booking backend.

- **Live URL:** [https://eventhive-api2.vercel.app](https://eventhive-api2.vercel.app/)
- **Latest release:** [v2.0.0](https://github.com/engrajibulhasan/eventhive-api/releases/latest)
- **Technical Interview Video:**
  - [JWT Authentication Flow](https://drive.google.com/file/d/19YSGDQqMgqk-LVeVPiDZ7VCUC6VZTOaY/view?usp=drivesdk)
  - [Role-Based Authorization](https://drive.google.com/file/d/15p0hfjayu21Sb-ORaS6jgsfdjrGT53rQ/view?usp=drivesdk)

## Tech stack

Node.js 22 · TypeScript (strict) · Express 5 · PostgreSQL (native `pg`, no ORM) · bcrypt · jsonwebtoken

Code is organized by feature: `src/modules/<auth | event | booking>`, each with its own route → controller → service → interface files.

## Roles

- **attendee**: browse events, book tickets, see and cancel their own bookings
- **organizer**: everything an attendee can do, plus create, update and delete their own events. Organizers can't book their own events.


## Run it locally

```bash
git clone https://github.com/engrajibulhasan/eventhive-api.git
cd eventhive-api
npm install
cp .env.example .env    # then fill in the values
npm run dev
```

The server runs on `http://localhost:3000`. Tables (`users`, `events`, `bookings`) are created automatically on the first start.

## Environment variables

`.env.example`:

```env
PORT=3000
DATABASE_URL=
JWT_SECRET=
JWT_EXPIRES_IN=7d
```

- `DATABASE_URL`: PostgreSQL connection string (I used NeonDB)
- `JWT_SECRET`: any long random string
- `JWT_EXPIRES_IN`: how long a login token stays valid

## Auth

Login returns a `token`. Send it on protected routes in either format:

```text
Authorization: Bearer <token>
Authorization: <token>
```

## Response format

```json
{ "success": true, "message": "...", "data": {} }
```

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

Business-rule errors (sold out, not your event, etc.) just send a clear `message`.

## API endpoints

Base URL: `/api/v1`

| # | Method | Endpoint | Access |
| --- | --- | --- | --- |
| 1 | POST | `/auth/signup` | Public |
| 2 | POST | `/auth/login` | Public |
| 3 | POST | `/events` | Organizer |
| 4 | GET | `/events?search=` | Public |
| 5 | GET | `/events/:id` | Public |
| 6 | PATCH | `/events/:id` | Organizer (owner) |
| 7 | DELETE | `/events/:id` | Organizer (owner) |
| 8 | POST | `/bookings` | Attendee / Organizer |
| 9 | GET | `/bookings` | Logged in |
| 10 | PATCH | `/bookings/:id/cancel` | Logged in (owner) |

### 1. Signup: `POST /auth/signup`

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional (default `attendee`). Returns **201** with the user, never the password.
Errors: `400` validation · `409` email already registered

### 2. Login: `POST /auth/login`

```json
{ "email": "sarah@eventhive.com", "password": "securePassword123" }
```

Returns **200** with `{ token, user: { id, name, email, role } }`.
Errors: `400` validation · `401` invalid email or password

### 3. Create event: `POST /events`

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.0
}
```

Returns **201** with the event. `available_seats` starts equal to `total_seats`, and `organizer_id` comes from the token.
Errors: `400` validation · `401` · `403` not an organizer

### 4. Get all events: `GET /events`

Newest first. Add `?search=typescript` to search title and description (case-insensitive). Returns **200**; `data` is `[]` when nothing matches.

### 5. Get one event: `GET /events/:id`

Returns **200** with the event plus `organizer: { id, name, email }`.
Errors: `400` invalid id · `404` not found

### 6. Update event: `PATCH /events/:id`

Send only the fields you want to change (`title`, `description`, `category`, `date`, `location`, `total_seats`, `price`):

```json
{ "title": "TypeScript Masterclass", "total_seats": 60 }
```

If `total_seats` changes, `available_seats` = new total − tickets already sold.
A price change only affects new bookings.
Errors: `400` validation / empty body / total below tickets sold · `401` · `403` not the owner · `404`

### 7. Delete event: `DELETE /events/:id`

Returns **200** with `data: null`. Not allowed while the event has confirmed bookings; its cancelled bookings are deleted along with it.
Errors: `400` has confirmed bookings · `401` · `403` not the owner · `404`

### 8. Book tickets: `POST /bookings`

```json
{ "event_id": 1, "tickets_booked": 2 }
```

Returns **201** with the booking. `total_price` = price × tickets, and the event's seats go down.
Errors: `400` validation / not enough seats / event already passed · `401` · `403` own event · `404` event not found

### 9. My bookings: `GET /bookings`

Returns **200** with your bookings, newest first:

```json
[
  {
    "id": 1,
    "event": { "id": 1, "title": "TypeScript Masterclass", "date": "2026-12-10T10:00:00.000Z", "location": "Dhaka Tech Hub" },
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z"
  }
]
```

Errors: `401`

### 10. Cancel booking: `PATCH /bookings/:id/cancel`

Returns **200** with the booking (`status: "cancelled"`), and the seats go back to the event.
Errors: `400` invalid id / event already started · `401` · `403` not your booking · `404` · `409` already cancelled

## Conclusion

It's a small project with some tricky parts. I learned a lot while building it, especially about writing SQL queries and handling complex business logic.
