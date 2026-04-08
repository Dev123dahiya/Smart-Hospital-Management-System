import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    department: { type: String, required: true },
    appointmentDate: { type: Date, required: true },
    symptoms: String,
    status: {
      type: String,
      enum: ["booked", "in_queue", "completed", "cancelled"],
      default: "booked"
    },
    queueNumber: Number
  },
  { timestamps: true }
);

const Appointment = mongoose.model("Appointment", appointmentSchema);
export default Appointment;
