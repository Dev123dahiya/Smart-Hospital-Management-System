import mongoose from "mongoose";

const patientProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    age: Number,
    bloodGroup: String,
    gender: String,
    allergies: [String],
    chronicConditions: [String],
    emergencyContact: {
      name: String,
      phone: String,
      relation: String
    }
  },
  { timestamps: true }
);

const PatientProfile = mongoose.model("PatientProfile", patientProfileSchema);
export default PatientProfile;
