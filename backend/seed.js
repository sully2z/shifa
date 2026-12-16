require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const Doctor = require("./models/Doctor");
const Appointment = require("./models/Appointment");
const doctors = require("./data");

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  await Appointment.deleteMany();
  await Doctor.deleteMany();
  const created = await Doctor.insertMany(doctors);
  console.log(`Inserted ${created.length} doctors`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seeding failed:", err.message);
  process.exit(1);
});
