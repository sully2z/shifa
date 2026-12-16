const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    specialty: { type: String, required: [true, "Specialty is required"], trim: true },
    title: { type: String, required: [true, "Title is required"], trim: true },
    city: { type: String, required: [true, "City is required"], trim: true },
    hospital: { type: String, required: [true, "Hospital is required"], trim: true },
    price: { type: Number, required: [true, "Price is required"], min: [0, "Price can't be negative"] },
    experience: { type: Number, default: 0, min: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviews: { type: Number, default: 0, min: 0 },
    img: { type: String, default: "assets/img/avatar.svg" },
    about: { type: String, default: "" },
    days: { type: [Number], default: [0, 1, 2, 3, 4] },
    slots: {
      type: [String],
      default: ["10:00 AM", "11:00 AM", "12:00 PM", "02:00 PM", "03:00 PM", "05:00 PM", "06:00 PM", "08:00 PM"]
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Doctor", doctorSchema);
