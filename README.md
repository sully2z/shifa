# Shifa — Doctor Appointment Booking

Shifa is a web application for booking clinic appointments in Egypt. Patients search doctors by specialty, city, fee and rating, open a doctor's profile, pick a free day and time, and manage their bookings. Admins add, edit and delete doctors from a manage page.

- **Phase 1:** front-end (HTML, CSS, JavaScript). The landing page rebuilds the *Premium Stays* Figma template in light and dark themes; the other pages are our own design.
- **Phase 2:** back-end with Node.js, Express and MongoDB. Every page now gets its data from the API with `fetch()`, and all changes are saved permanently.

Faculty of Computers and Data Science, Alexandria University — Web Programming, Fall 2026.

## Team members

| # | Full name | Student ID | Main contribution |
|---|---|---|---|
| 1 | Youssef Ahmed Hamedo | 2403242213 | Design system and light/dark theme, landing hero and search panel; Express server setup, MongoDB connection, error handling, `api()` helper, README and GitHub |
| 2 | Muhammad Ahmed Sulaiman Moawad | 2403249505 | Landing page sections and slider; `data.js` and `seed.js`; landing page cards loaded from the API |
| 3 | Kenzy Walid Ameen Ahmed | 2403249346 | Doctors listing page with filters and sorting; `Doctor` model; `GET /api/doctors` with filters and `GET /api/doctors/meta` |
| 4 | Sama Hassan Mohamed | 2406248438 | Doctor profile and booking; `Appointment` model; `GET /api/doctors/:id`, `POST /api/appointments`, taken-slots route |
| 5 | Jana Mohamed Sameh Abdelhamid | 2406241511 | Login and registration with validation; `User` model; register and login routes with bcrypt password hashing |
| 6 | Nadeen Nabil Mohamed | 2406246377 | My Appointments dashboard; `GET /api/appointments` with `populate`, cancel route |
| 7 | Adham Emad | 2403241515 | About Us page; Manage page (add, edit, delete doctors); `POST`, `PUT`, `DELETE /api/doctors`; testing of all pages and routes |

## Tech stack

| Part | Technologies |
|---|---|
| Front-end | HTML5, CSS3 (custom properties for light/dark theme, Grid, Flexbox), vanilla JavaScript (`fetch`, `localStorage` for the theme and the logged-in user) |
| Back-end | Node.js, Express 5, Mongoose, MongoDB, bcryptjs, cors, dotenv, nodemon |

## Project structure

```
shifa/
|-- backend/
|   |-- models/
|   |   |-- Doctor.js        main collection
|   |   |-- Appointment.js   created by the visitor
|   |   `-- User.js
|   |-- data.js              12 doctors for seeding
|   |-- seed.js
|   |-- server.js            Express app and all API routes
|   |-- package.json
|   `-- .env.example
|-- frontend/                Phase 1 pages, now connected to the API
|   |-- index.html  doctors.html  doctor.html  appointments.html
|   |-- login.html  register.html  about.html  manage.html
|   |-- css/  js/  assets/
|-- screenshots/
`-- README.md
```

## How to run

1. Install **Node.js** (v18 or newer) and **MongoDB Community Server**, or use a free MongoDB Atlas cluster.
2. Create `backend/.env` (copy `backend/.env.example`):

   ```
   MONGO_URI=mongodb://127.0.0.1:27017/shifa
   PORT=5000
   ```

3. In a terminal:

   ```bash
   cd backend
   npm install
   npm run seed
   npm run dev
   ```

4. Open **http://localhost:5000** — Express serves the front-end and the API from the same address.

`npm run seed` deletes all doctors and appointments and inserts the 12 doctors from `data.js`.

## API routes

| Method | Route | What it does |
|---|---|---|
| GET | `/api/doctors` | Get all doctors. Filters: `?specialty=`, `?city=`, `?q=` (name or hospital), `?maxPrice=`, `?minRating=`, `?sort=rating\|priceLow\|priceHigh\|experience\|newest`, `?limit=` |
| GET | `/api/doctors/meta` | Specialties (with doctor count) and cities, for filters and landing cards |
| GET | `/api/doctors/:id` | Get one doctor (400 bad id, 404 not found) |
| POST | `/api/doctors` | Add a doctor (400 if required fields are missing) |
| PUT | `/api/doctors/:id` | Edit a doctor (400 / 404) |
| DELETE | `/api/doctors/:id` | Delete a doctor and their appointments (400 / 404) |
| GET | `/api/appointments` | Get all appointments, filter with `?email=`; the doctor is included with `populate` |
| GET | `/api/appointments/taken?doctor=&date=` | Times already booked for a doctor on a day |
| POST | `/api/appointments` | Book an appointment (400 missing data or slot taken, 404 doctor not found) |
| PUT | `/api/appointments/:id/cancel` | Cancel an appointment (400 / 404) |
| POST | `/api/users/register` | Create an account; the password is hashed with bcrypt (400 if the email is already used) |
| POST | `/api/users/login` | Log in (401 wrong email or password) |

Errors always come back as JSON: `{ "message": "..." }`.

## Screenshots

| Page | Light | Dark |
|---|---|---|
| Landing | ![](screenshots/index-light.png) | ![](screenshots/index-dark.png) |
| Find doctors | ![](screenshots/doctors-light.png) | ![](screenshots/doctors-dark.png) |
| Doctor profile and booking | ![](screenshots/doctor-light.png) | ![](screenshots/doctor-dark.png) |
| My appointments | ![](screenshots/appointments-light.png) | ![](screenshots/appointments-dark.png) |
| Manage doctors | ![](screenshots/manage-light.png) | ![](screenshots/manage-dark.png) |
