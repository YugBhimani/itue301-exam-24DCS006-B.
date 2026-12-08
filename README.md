# MediSlot — Clinic Appointment Booking System

**Course:** ITUE301: Advanced Web Development Frameworks (Set B)  
**Institution:** CHARUSAT | CSPIT / DEPSTAR | B.Tech Semester 5 | AY 2026–27  

MediSlot is a full-stack MERN clinic appointment booking application featuring role-based JWT authentication, server-side fee calculation, slot clash prevention, `node-cache` response caching, asynchronous `EventEmitter` SMS reminder simulation, and `React.lazy` code splitting.

---

## 1. Technology Stack

- **Frontend:** React 18, Vite, React Router DOM v6, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication & Security:** JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `cors`, `dotenv`
- **Caching & Events:** `node-cache` (60s TTL), Node.js `EventEmitter`
- **API Testing:** Postman / Thunder Client

---

## 2. Project Folder Structure

```text
MediSlot/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── MyAppointmentsPage.jsx
│   │   │   └── DoctorPanel.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── backend/
│   ├── config/
│   │   ├── cache.js
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Doctor.js
│   │   └── Appointment.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   └── appointmentController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   └── appointmentRoutes.js
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateAppointment.js
│   │   ├── notFound.js
│   │   └── errorHandler.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── utils/
│   │   └── generateAppointmentNo.js
│   ├── seed/
│   │   ├── seedDoctors.js
│   │   └── seedUsers.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── README.md
├── REQUIREMENT_AUDIT.md
└── .gitignore
```

---

## 3. MongoDB Setup

1. Install **MongoDB Community Server** and **MongoDB Compass** (or use a local MongoDB instance).
2. Ensure the MongoDB service is running on `127.0.0.1:27017`.
3. The application uses database `medislot` with three collections: `users`, `doctors`, and `appointments`.

---

## 4. Environment Configuration

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace_with_a_long_random_secret
```

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000
```

---

## 5. Installation & Run Commands

### Backend Installation & Seeding
```bash
cd MediSlot/backend
npm install
npm run seed
npm start
```
> `npm run seed` executes `node seed/seedDoctors.js && node seed/seedUsers.js`, inserting 3 doctors and 2 demo user accounts (1 doctor, 1 patient).

### Frontend Installation & Development Server
```bash
cd MediSlot/frontend
npm install
npm run dev
```

### Frontend Production Build
```bash
cd MediSlot/frontend
npm run build
```

---

## 6. Demo Credentials & Patient Registration

### Seeded Accounts (Development / Exam Demo Only)
- **Doctor Account (`role: doctor`):** `doctor@medislot.com` / `Doctor@123`
- **Patient Account (`role: patient`):** `patient@medislot.com` / `Patient@123`

### Patient Registration
New patients can register either via the **LoginPage** toggle ("New patient? Create an account") or via `POST /api/v1/auth/register`. Registration always assigns `role: "patient"` and ignores any client-submitted role.

---

## 7. API Endpoints & Authorization

**Base URL:** `http://localhost:5000/api/v1`

| # | Method | Endpoint | Access | Description |
|---|---|---|---|---|
| 1 | `POST` | `/auth/register` | Public | Register a new patient (hashes password with bcrypt, forces `patient` role) |
| 2 | `POST` | `/auth/login` | Public | Authenticate user and return 1-hour JWT + safe user info |
| 3 | `GET` | `/doctors` | Public | List all doctors (cached with `node-cache`, TTL 60s, `X-Cache: HIT/MISS`) |
| 4 | `PATCH` | `/doctors/:id` | Doctor | Update doctor `isAvailable` and invalidate `doctors:all` cache |
| 5 | `POST` | `/appointments` | Patient | Book appointment (validates input, checks clash, computes fee server-side, emits event) |
| 6 | `GET` | `/appointments/my` | Patient | List logged-in patient's appointments sorted by date descending |
| 7 | `PATCH` | `/appointments/:id/cancel` | Owner | Cancel own `booked` appointment (returns `403` for other users) |
| 8 | `PATCH` | `/appointments/:id/status` | Doctor | Advance status: `booked` → `checked-in` → `in-consultation` → `completed` |

### JWT Authorization in Postman
1. Send `POST /api/v1/auth/login` with valid credentials and copy the `token` from the JSON response.
2. For protected endpoints, open the **Authorization** tab in Postman, select **Bearer Token**, and paste the token (or set header `Authorization: Bearer <token>`).

### Example Postman Requests
**Book Appointment (`POST /api/v1/appointments`)**
```json
{
  "doctorId": "<DOCTOR_OBJECT_ID>",
  "date": "2026-12-10",
  "timeSlot": "10:00",
  "visitType": "video"
}
```
**Update Doctor Availability (`PATCH /api/v1/doctors/:id`)**
```json
{
  "isAvailable": false
}
```
**Update Appointment Status (`PATCH /api/v1/appointments/:id/status`)**
```json
{
  "status": "checked-in"
}
```

---

## 8. Richardson Maturity Model

The MediSlot REST API is at **Level 2** of the Richardson Maturity Model.  
It exposes resource-oriented URIs (`/doctors`, `/appointments`, `/auth/login`) and uses standard HTTP methods (`GET`, `POST`, `PATCH`) together with meaningful HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia links (Level 3).

---

## 9. Lazy Loading & Bundle Size Measurements

`DoctorPanel` is loaded dynamically in `frontend/src/App.jsx` using:
```javascript
const DoctorPanel = React.lazy(() => import('./pages/DoctorPanel'));
```
wrapped inside `<Suspense fallback={<div className="state-box">Loading doctor tools…</div>}>`.

### Procedure to Capture Before/After Measurements
1. Temporarily import `DoctorPanel` statically in `App.jsx` and run `npm run build`. Record the main JS bundle size.
2. Restore `React.lazy(() => import('./pages/DoctorPanel'))` with `Suspense` and run `npm run build` again.
3. Record the new main JS bundle size and identify the separate `DoctorPanel-*.js` chunk in `dist/assets/`.
4. Open browser DevTools → **Network** tab → select **Slow 3G** throttling.
5. Visit `/my-appointments` and confirm the `DoctorPanel` chunk is **not** downloaded.
6. Navigate to `/doctor` (logged in as doctor) and confirm the separate `DoctorPanel` chunk downloads on demand.

### Bundle Size Comparison Table
| Build Version | Main JS Bundle Size | DoctorPanel Separate Chunk |
|---|---|---|
| Before Lazy Loading | `TODO: Capture from pre-lazy npm run build` | Not split (bundled in main) |
| After Lazy Loading | `183.74 kB` (`59.05 kB` gzip) — `dist/assets/index-CGofdAT1.js` | `4.40 kB` (`1.47 kB` gzip) — `dist/assets/DoctorPanel-KDhFN-ip.js` |

---

## 10. Cache Performance Measurement (`node-cache`)

`GET /api/v1/doctors` caches the doctor list under key `doctors:all` for `60` seconds and sets `X-Cache: MISS` or `X-Cache: HIT`.

### Postman Capture Steps
1. Ensure cache is empty (restart backend or wait 60s, or call `PATCH /api/v1/doctors/:id` to invalidate).
2. Send `GET http://localhost:5000/api/v1/doctors` in Postman and record the response time for `MISS 1`. Repeat after invalidation/expiry for `MISS 2` and `MISS 3`.
3. Immediately send `GET http://localhost:5000/api/v1/doctors` 3 times within 60 seconds and record `HIT 1`, `HIT 2`, and `HIT 3` along with `X-Cache: HIT` in response headers.

| Request | Response Time |
|---|---|
| MISS 1 | `TODO: Actual Postman ms` |
| MISS 2 | `TODO: Actual Postman ms` |
| MISS 3 | `TODO: Actual Postman ms` |
| Average MISS | `TODO: Calculated ms` |
| HIT 1 | `TODO: Actual Postman ms` |
| HIT 2 | `TODO: Actual Postman ms` |
| HIT 3 | `TODO: Actual Postman ms` |
| Average HIT | `TODO: Calculated ms` |

**Interpretation:** `TODO: Complete after recording actual measurements — e.g., Cache HIT responses are faster than Cache MISS responses because data is served directly from in-memory node-cache without querying MongoDB.`

---

## 11. EventEmitter Asynchronous Reminder & Console Evidence

In `backend/events/appointmentEvents.js`, `AppointmentEmitter` extends Node.js `EventEmitter` and exports a shared instance. `backend/listeners/reminderListener.js` registers the `appointment-booked` listener once at startup in `server.js`.

When `POST /api/v1/appointments` saves an appointment, it emits `appointment-booked` and immediately returns `HTTP 201` without awaiting the 2-second `setTimeout` SMS simulation.

### Capturing Console Evidence
1. Start the backend (`npm start`).
2. Send `POST /api/v1/appointments` from Postman or the React UI.
3. Observe the backend terminal output:
   - `[REMINDER] start [...]` appears when the event fires.
   - `[POST] [/api/v1/appointments] [201] [... ms]` from `requestLogger` appears **before** `[REMINDER] done [...]` (which logs ~2000 ms later).

---

## 12. Database Validation Error Example

Sending an invalid `POST /api/v1/auth/register` payload (e.g., a 5-digit phone number `"12345"`):
```json
{
  "success": false,
  "message": "Phone number must be exactly 10 digits"
}
```
Returned with HTTP status `400 Bad Request` by `errorHandler.js` catching Mongoose `ValidationError`.

---

## 13. Scaling Analysis (3 Backend Instances Behind a Load Balancer)

When running MediSlot across three backend instances behind a load balancer:
1. **`node-cache`** is process-local, so each instance holds separate stale data; replace it with a shared **Redis** cache and centralized invalidation.
2. **`EventEmitter`** is local to a single Node.js process and does not survive restarts; replace it with a distributed message broker such as **RabbitMQ**, **Kafka**, or **Redis Streams**.
3. **Slot-clash checks** (`findOne` followed by `save`) are not atomic across instances and can race into double bookings; use **MongoDB transactions** or an **atomic slot-reservation strategy** (e.g., a unique compound reservation key for active slots).
4. Keep all Express instances **stateless** by storing shared cache, coordination, and messaging state in external services.

---

## 14. Known Limitations & Production Improvements

- **Concurrency Trade-off:** The compound index `{ doctorId: 1, date: 1, timeSlot: 1 }` speeds up clash queries but is not unique because cancelled appointments must allow rebooking the same slot. Under simultaneous concurrent requests, two `findOne` checks could pass before either `save()` completes. In production, use a dedicated slot-reservation collection with a unique compound index on active bookings or MongoDB multi-document transactions.

---

## 15. Troubleshooting

- **MongoDB Connection Error:** Verify `mongod` is running on `127.0.0.1:27017` and `backend/.env` has the correct `MONGO_URI`.
- **401 Unauthorized on Frontend:** JWT tokens expire after `1h`. Log out and log in again to obtain a fresh token.
- **CORS / Network Error:** Ensure `backend` is running on port `5000` and `frontend/.env` has `VITE_API_URL=http://localhost:5000`.

---

## 16. GitHub Submission Commands

```bash
cd MediSlot
git init
git add .
git commit -m "Complete MediSlot Set B implementation"
git branch -M main
git remote add origin https://github.com/<your-username>/itue301-exam-<roll-number>-<batch>.git
git push -u origin main
git rev-parse HEAD
```

---

## 17. PDF Report (`[RollNo]_SetB_Report.pdf`) Screenshot Checklist

Capture these 9 actual screenshots during your local run:
1. `MyAppointmentsPage` showing `AppointmentCard`s, coloured status badges, and both filters.
2. Postman `POST /api/v1/appointments` returning `201 Created`.
3. Postman double booking same doctor/date/slot returning `409 Conflict`.
4. `npm run build` terminal output showing the separate `DoctorPanel` JS chunk.
5. Browser DevTools **Network** tab with **Slow 3G** showing lazy chunk download on `/doctor`.
6. Postman response headers showing `X-Cache: MISS`.
7. Postman response headers showing `X-Cache: HIT`.
8. Backend terminal output showing `[POST] [/api/v1/appointments] [201]` logged before `[REMINDER] done`.
9. MongoDB Compass showing the saved `Appointment` document.
