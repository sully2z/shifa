const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Email is not valid"]
    },
    phone: {
      type: String,
      required: [true, "Phone is required"],
      match: [/^01[0125][0-9]{8}$/, "Phone must be an Egyptian mobile number"]
    },
    birth: { type: Date, required: [true, "Date of birth is required"] },
    gender: { type: String, enum: ["Male", "Female"], required: [true, "Gender is required"] },
    password: { type: String, required: [true, "Password is required"] }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
