# MediSlot – Clinic Appointment Booking System

ITUE301 Advanced Web Development Frameworks · Set B practical exam.

Patients book and track appointments, doctors move patients through the visit, and the doctor list is cached so the morning rush does not hit MongoDB every time.

```
frontend/   React + Vite app (pages, components, AuthContext, api.js)
backend/    Express API (routes, controllers, middleware, models, events, listeners)
```

## 1. MongoDB setup

install MongoDB Community, start it, use `mongodb://127.0.0.1:27017/medislot`.

## 2. Run the backend

```bash
cd backend
cp .env.example .env        # then edit MONGO_URI and JWT_SECRET
npm install
npm run seed                # 4 doctors (one unavailable) + demo accounts
npm start                   # or: node server.js   -> http://localhost:5000
```

Demo logins created by the seed: `patient@medislot.com / Patient@123`, `doctor@medislot.com / Doctor@123`, `admin@medislot.com / Admin@123`.
(The register endpoint always creates patients; the doctor account is created by the seed script with `role: 'doctor'` directly in the DB.)

## 3. Run the frontend

```bash
cd frontend
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api/v1
npm install
npm run dev                 # http://localhost:5173
```

## 4. REST endpoints (`/api/v1`)

| Method | Endpoint                 | Access     | Purpose                                                  |
| ------ | ------------------------ | ---------- | -------------------------------------------------------- |
| POST   | /auth/register           | Public     | Register patient (bcrypt hash, role forced to `patient`) |
| POST   | /auth/login              | Public     | Verify password, issue JWT `{id, role}` (1h)             |
| GET    | /doctors                 | Public     | List doctors (cached 60s, `X-Cache` header)              |
| PATCH  | /doctors/:id             | Doctor     | Toggle `isAvailable` + invalidate cache                  |
| POST   | /appointments            | Patient    | Book (400 / 409 / 201)                                   |
| GET    | /appointments/my         | Patient    | Own appointments, newest first                           |
| PATCH  | /appointments/:id/cancel | Owner only | Cancel (403 if not owner, 400 if not `booked`)           |
| PATCH  | /appointments/:id/status | Doctor     | Move forward one step only                               |

Middleware (each in `backend/middleware/`): `requestLogger` (global), `authGuard`, `authorize(...roles)`, `validateAppointment`, plus 404 handler and global `errorHandler` (registered last).

## 5. Richardson Maturity Model

**Level 2.** Resources have their own URIs (`/doctors`, `/appointments/:id`) and the API uses the correct HTTP verbs and status codes (200/201/400/401/403/404/409/500) instead of one RPC-style endpoint.
It is not Level 3 because responses carry no hypermedia links (HATEOAS) telling the client what it can do next.

## 6. Bundle size (Task 2a)

Measured with `npm run build` (Vite 5) – **re-run on your own machine and replace with your values + screenshots.**

| Build                                             | Main JS bundle | Gzip     | Separate chunks              |
| ------------------------------------------------- | -------------- | -------- | ---------------------------- |
| Before lazy loading (static `import DoctorPanel`) | 174.22 kB      | 56.67 kB | none                         |
| After lazy loading (`React.lazy` + `Suspense`)    | 175.06 kB      | 57.06 kB | `DoctorPanel-*.js` (0.31 kB) |

**Interpretation:** the main bundle did not shrink, it grew by ~0.8 kB, because `DoctorPanel` is currently only a placeholder (almost no code to move out) and `lazy()`/`Suspense` add a little overhead. The benefit is structural: the Doctor Panel is now a separate chunk fetched only when `/doctor` is opened (proved in the Network tab under Slow 3G). The saving becomes real once the panel grows (tables, charts, extra libraries). For a very small app, lazy loading is not worth the complexity.

## 7. Cache response times (Task 5b) – fill with YOUR Postman readings

`GET /api/v1/doctors`. First call after server start / after a PATCH = MISS; immediate repeats = HIT.

| #           | MISS (ms) | HIT (ms) |
| ----------- | --------- | -------- |
| 1           | \_\_\_    | \_\_\_   |
| 2           | \_\_\_    | \_\_\_   |
| 3           | \_\_\_    | \_\_\_   |
| **Average** | \_\_\_    | \_\_\_   |

Tip: to get 3 MISS readings, call `PATCH /doctors/:id` (as doctor) between each reading – it deletes the cache key.
**Interpretation (edit with your numbers):** a HIT is served from process memory with no MongoDB round-trip, so it is consistently faster than a MISS, which must query the database first.

## 8. Scaling analysis (Task 5d) – 3 instances behind a load balancer

- **node-cache:** each instance has its own private cache, so after a doctor toggles availability only one instance deletes its key; the other two keep serving stale data for up to 60s. Replace with a shared cache such as Redis (or pub/sub invalidation).
- **EventEmitter:** events live inside one process, so the reminder only runs on the instance that handled the booking and is lost if that instance crashes. Replace with a durable message queue (Redis/BullMQ, RabbitMQ) consumed by a separate worker.
- **Slot-clash check:** `findOne` then `create` is not atomic, so two patients hitting different instances at the same moment can both pass the check and double-book. Fix with a database-level unique index on (doctorId, date, timeSlot) for active appointments (catch error 11000 → 409) or a transaction.
- **Stateless design:** instances should hold no state themselves (JWT auth is already stateless); cache, events and locks move to shared external services so any instance can serve any request.
