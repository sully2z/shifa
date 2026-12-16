const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: [true, "Doctor is required"] },
    patientName: { type: String, required: [true, "Patient name is required"], trim: true },
    patientEmail: { type: String, required: [true, "Patient email is required"], lowercase: true, trim: true },
    date: {
      type: String,
      required: [true, "Date is required"],
      match: [/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"]
    },
    time: { type: String, required: [true, "Time is required"] },
    note: { type: String, default: "", maxlength: 300 },
    code: { type: String, unique: true },
    status: { type: String, enum: ["upcoming", "cancelled"], default: "upcoming" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Appointment", appointmentSchema);
