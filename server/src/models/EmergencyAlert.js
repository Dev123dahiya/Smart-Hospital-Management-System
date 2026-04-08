import mongoose from "mongoose";

const emergencyAlertSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    triggeredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    location: { type: String, required: true },
    severity: {
      type: String,
      enum: ["medium", "high", "critical"],
      default: "high"
    },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ["active", "resolved"],
      default: "active"
    }
  },
  { timestamps: true }
);

const EmergencyAlert = mongoose.model("EmergencyAlert", emergencyAlertSchema);
export default EmergencyAlert;
