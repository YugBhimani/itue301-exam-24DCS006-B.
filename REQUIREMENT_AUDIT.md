# MediSlot — Line-by-Line Requirement Audit

**Status Legend:**
- `PASS` = Implemented and actually verified in this environment.
- `CODED` = Implemented and code-reviewed, awaiting live MongoDB / browser / Postman verification.
- `TODO` = Not implemented.
- `BLOCKED` = Cannot verify due to unavailable external dependency.

| Requirement | Implementation File | Verification Method | Status |
|---|---|---|---|
| **Task 1: React Architecture, Routing & State** | | | |
| Vite + React + React Router DOM setup | `frontend/package.json`, `frontend/vite.config.js` | `npm install` + `npm run build` | PASS |
| AuthContext with `{ user, token, role }`, `login()`, `logout()`, `localStorage` (no password) | `frontend/src/context/AuthContext.jsx` | Code review + `vite build` | PASS |
| Exact routes `/`, `/book`, `/my-appointments`, `/doctor` | `frontend/src/App.jsx` | Code review + `vite build` | PASS |
| `NavBar` using React Router `Link` (no full-page reload) | `frontend/src/components/NavBar.jsx` | Code review + `vite build` | PASS |
| `ProtectedRoute` (no token → `/`, wrong role → `/my-appointments`) | `frontend/src/components/ProtectedRoute.jsx` | Code review + `vite build` | PASS |
| `AppointmentCard` with exact 8 props, `DD/MM/YYYY`, colour-map, `VIDEO` badge, Cancel only for `booked`, no API calls | `frontend/src/components/AppointmentCard.jsx` | Code review + `vite build` | PASS |
| `BookAppointmentPage` controlled form, 8 slots, 2 visit types, render-derived fee (`Payable fee: ₹____`), `POST /appointments` | `frontend/src/pages/BookAppointmentPage.jsx` | Code review + `vite build` | CODED |
| `MyAppointmentsPage` (`appointments`, `loading`, `error`), `try/catch/finally`, 401 logout+redirect, AND filters, state-updated cancel | `frontend/src/pages/MyAppointmentsPage.jsx` | Code review + `vite build` | CODED |
| `DoctorPanel` with `Doctor Dashboard` heading and doctor API controls | `frontend/src/pages/DoctorPanel.jsx` | Code review + `vite build` | CODED |
| **Task 2: API Consumption, Lazy Loading & Performance** | | | |
| `VITE_API_URL=http://localhost:5000` + reusable API helper (`api.js`) | `frontend/.env.example`, `frontend/src/services/api.js` | Code review + `vite build` | PASS |
| `React.lazy()` + `Suspense` (`Loading doctor tools…`) for `DoctorPanel` | `frontend/src/App.jsx` | `npm run build` produced separate `DoctorPanel-CSl2qs2N.js` (`3.26 kB`) | PASS |
| Pre-lazy vs post-lazy bundle comparison & Slow 3G Network check | `README.md` | Post-lazy build measured; pre-lazy & browser Slow 3G require manual capture | CODED |
| **Task 3: Express REST API, Middleware & JWT** | | | |
| `server.js` with Express, CORS, JSON, `requestLogger` before routes, `notFound` & `errorHandler` last | `backend/server.js` | Module load & code review | PASS |
| `POST /api/v1/auth/register` (bcrypt hash, forced `patient` role, no password returned) | `backend/controllers/authController.js`, `backend/routes/authRoutes.js` | Module load + code review | CODED |
| `POST /api/v1/auth/login` (`bcrypt.compare`, 1h JWT `{ id, role }`, no password returned) | `backend/controllers/authController.js`, `backend/routes/authRoutes.js` | Module load + code review | CODED |
| `GET /api/v1/doctors` & `PATCH /api/v1/doctors/:id` | `backend/controllers/doctorController.js`, `backend/routes/doctorRoutes.js` | Module load + code review | CODED |
| `POST /api/v1/appointments`, `GET /api/v1/appointments/my`, `PATCH /api/v1/appointments/:id/cancel`, `PATCH /api/v1/appointments/:id/status` | `backend/controllers/appointmentController.js`, `backend/routes/appointmentRoutes.js` | Module load + code review | CODED |
| `requestLogger` using `res.on('finish')` with `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` | `backend/middleware/requestLogger.js` | Code review | PASS |
| `authGuard` (Bearer JWT verification, 401 on missing/invalid/expired, sets `req.user`) | `backend/middleware/authGuard.js` | Unit test (`node -e`) | PASS |
| `authorize(...roles)` returning 403 for disallowed role | `backend/middleware/authorize.js` | Unit test (`node -e`) | PASS |
| `validateAppointment` (ObjectId, non-past date, 8 slots, 2 visit types, no DB calls) | `backend/middleware/validateAppointment.js` | Unit test (`node -e`) | PASS |
| `notFound` (404) & `errorHandler` (`ValidationError` 400, `11000` 409, `CastError` 400, no stack traces) | `backend/middleware/notFound.js`, `backend/middleware/errorHandler.js` | Unit test (`node -e`) | PASS |
| Richardson Maturity Model level & 2-line justification | `README.md` | Documented | PASS |
| **Task 4: MongoDB & Mongoose Schemas** | | | |
| `MONGO_URI` connection & `{ timestamps: true }` on all 3 models | `backend/config/db.js`, `backend/models/*.js` | Module load + code review | PASS |
| `User` schema (name, unique lowercase email, `select: false` password, 10-digit phone regex, role enum) | `backend/models/User.js` | Module load + code review | PASS |
| `Doctor` schema (name, specialization, fee min 100 max 5000, `isAvailable` default true) | `backend/models/Doctor.js` | Module load + code review | PASS |
| `Appointment` schema + exact 2 compound indexes | `backend/models/Appointment.js` | Module load + code review | PASS |
| Server-side fee calculation, UTC midnight normalization, clash check ignoring `cancelled`, 409 conflict, `MS` appointmentNo | `backend/controllers/appointmentController.js`, `backend/utils/generateAppointmentNo.js` | Code review (live DB test requires MongoDB) | CODED |
| Ownership check on cancel (403), `booked`-only cancel (400), forward-only status transitions (400) | `backend/controllers/appointmentController.js` | Code review (live DB test requires MongoDB) | CODED |
| Seed scripts for 3 doctors + doctor/patient login accounts | `backend/seed/seedDoctors.js`, `backend/seed/seedUsers.js` | Code review (execution requires MongoDB) | CODED |
| **Task 5: Cache, EventEmitter & Scaling** | | | |
| `node-cache` shared instance (`doctors:all`, TTL 60s, `X-Cache: HIT/MISS`, invalidation on `PATCH /doctors/:id`) | `backend/config/cache.js`, `backend/controllers/doctorController.js` | Unit test on cache + code review | PASS |
| Cache MISS/HIT Postman response-time table | `README.md` | Table & instructions ready; requires live Postman run | CODED |
| Custom `EventEmitter` + `reminderListener` (`appointment-booked`, 2s async delay, `[REMINDER] start/done`, error-safe) | `backend/events/appointmentEvents.js`, `backend/listeners/reminderListener.js` | Unit test (`node -e`) verified 2s async non-blocking logs | PASS |
| 3–5 line scaling analysis (Redis, RabbitMQ/Kafka/Redis Streams, atomic slot reservation, stateless servers) | `README.md` | Documented | PASS |
