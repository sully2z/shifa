require("dotenv").config({ quiet: true });
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const bcrypt = require("bcryptjs");

const Doctor = require("./models/Doctor");
const Appointment = require("./models/Appointment");
const User = require("./models/User");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

function checkId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid id" });
  }
  next();
}

/* ---------- Doctors ---------- */

app.get("/api/doctors", async (req, res) => {
  const { specialty, city, q, maxPrice, minRating, sort, limit } = req.query;
  const filter = {};

  if (specialty) filter.specialty = specialty;
  if (city) filter.city = city;
  if (maxPrice) filter.price = { $lte: Number(maxPrice) };
  if (minRating) filter.rating = { $gte: Number(minRating) };
  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ name: regex }, { hospital: regex }];
  }

  const sorts = {
    rating: { rating: -1 },
    priceLow: { price: 1 },
    priceHigh: { price: -1 },
    experience: { experience: -1 },
    newest: { createdAt: -1 }
  };

  const doctors = await Doctor.find(filter)
    .sort(sorts[sort] || sorts.rating)
    .limit(Number(limit) || 0);
  res.json(doctors);
});

app.get("/api/doctors/meta", async (req, res) => {
  const specialties = await Doctor.aggregate([
    { $group: { _id: "$specialty", count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);
  const cities = await Doctor.distinct("city");
  res.json({
    specialties: specialties.map((s) => ({ name: s._id, count: s.count })),
    cities: cities.sort()
  });
});

app.get("/api/doctors/:id", checkId, async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ message: "Doctor not found" });
  res.json(doctor);
});

app.post("/api/doctors", async (req, res) => {
  const doctor = await Doctor.create(req.body);
  res.status(201).json(doctor);
});

app.put("/api/doctors/:id", checkId, async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: "after",
    runValidators: true
  });
  if (!doctor) return res.status(404).json({ message: "Doctor not found" });
  res.json(doctor);
});

app.delete("/api/doctors/:id", checkId, async (req, res) => {
  const doctor = await Doctor.findByIdAndDelete(req.params.id);
  if (!doctor) return res.status(404).json({ message: "Doctor not found" });
  await Appointment.deleteMany({ doctor: doctor._id });
  res.json({ message: "Doctor deleted" });
});

/* ---------- Appointments ---------- */

app.get("/api/appointments", async (req, res) => {
  const filter = {};
  if (req.query.email) filter.patientEmail = req.query.email.toLowerCase();

  const appointments = await Appointment.find(filter)
    .populate("doctor")
    .sort({ date: 1, time: 1 });
  res.json(appointments);
});

app.get("/api/appointments/taken", async (req, res) => {
  const { doctor, date } = req.query;
  if (!mongoose.isValidObjectId(doctor) || !date) {
    return res.status(400).json({ message: "doctor and date are required" });
  }
  const booked = await Appointment.find({ doctor, date, status: "upcoming" });
  res.json(booked.map((a) => a.time));
});

app.post("/api/appointments", async (req, res) => {
  const { doctor, date, time } = req.body;

  if (!mongoose.isValidObjectId(doctor)) {
    return res.status(400).json({ message: "Invalid doctor id" });
  }
  const found = await Doctor.findById(doctor);
  if (!found) return res.status(404).json({ message: "Doctor not found" });

  const taken = await Appointment.findOne({ doctor, date, time, status: "upcoming" });
  if (taken) return res.status(400).json({ message: "This time is already booked" });

  const code = "SH-" + Math.random().toString(36).slice(2, 7).toUpperCase();
  const appointment = await Appointment.create({ ...req.body, code, status: "upcoming" });
  res.status(201).json(appointment);
});

app.put("/api/appointments/:id/cancel", checkId, async (req, res) => {
  const appointment = await Appointment.findByIdAndUpdate(
    req.params.id,
    { status: "cancelled" },
    { returnDocument: "after" }
  );
  if (!appointment) return res.status(404).json({ message: "Appointment not found" });
  res.json(appointment);
});

/* ---------- Users ---------- */

app.post("/api/users/register", async (req, res) => {
  const { password } = req.body;
  if (!password || password.length < 8 || !/[0-9]/.test(password)) {
    return res.status(400).json({ message: "Password needs 8 characters and a number" });
  }

  const exists = await User.findOne({ email: String(req.body.email).toLowerCase() });
  if (exists) return res.status(400).json({ message: "This email is already registered" });

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ ...req.body, password: hashed });
  res.status(201).json({ name: user.name, email: user.email });
});

app.post("/api/users/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  const correct = user && (await bcrypt.compare(password, user.password));
  if (!correct) return res.status(401).json({ message: "Wrong email or password" });

  res.json({ name: user.name, email: user.email });
});

/* ---------- Errors ---------- */

app.use("/api", (req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err, req, res, next) => {
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(", ") });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: `Invalid value for ${err.path}` });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Body must be valid JSON" });
  }
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server" });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("Could not connect to MongoDB:", err.message);
    process.exit(1);
  });
