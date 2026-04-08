import dotenv from "dotenv";
import { connectDb } from "../config/db.js";
import Appointment from "../models/Appointment.js";
import EmergencyAlert from "../models/EmergencyAlert.js";
import MedicalReport from "../models/MedicalReport.js";
import PatientProfile from "../models/PatientProfile.js";
import Payment from "../models/Payment.js";
import Prescription from "../models/Prescription.js";
import User from "../models/User.js";

dotenv.config();

const seed = async () => {
  await connectDb();

  await Promise.all([
    Appointment.deleteMany(),
    EmergencyAlert.deleteMany(),
    MedicalReport.deleteMany(),
    PatientProfile.deleteMany(),
    Payment.deleteMany(),
    Prescription.deleteMany(),
    User.deleteMany()
  ]);

  const [admin, doctor, patient] = await User.create([
    {
      name: "Admin User",
      email: "admin@hospital.com",
      password: "123456",
      role: "admin",
      department: "Operations"
    },
    {
      name: "Dr. Meera Sharma",
      email: "doctor@hospital.com",
      password: "123456",
      role: "doctor",
      department: "Cardiology",
      specialization: "Cardiologist"
    },
    {
      name: "Rahul Verma",
      email: "patient@hospital.com",
      password: "123456",
      role: "patient",
      phone: "9999999999"
    }
  ]);

  await PatientProfile.create({
    user: patient._id,
    age: 32,
    bloodGroup: "B+",
    gender: "Male",
    allergies: ["Penicillin"],
    chronicConditions: ["Hypertension"],
    emergencyContact: {
      name: "Anita Verma",
      phone: "8888888888",
      relation: "Spouse"
    }
  });

  const appointment = await Appointment.create({
    patient: patient._id,
    doctor: doctor._id,
    department: "Cardiology",
    appointmentDate: new Date(),
    symptoms: "Chest discomfort and fatigue",
    status: "in_queue",
    queueNumber: 1
  });

  await Prescription.create({
    appointment: appointment._id,
    patient: patient._id,
    doctor: doctor._id,
    diagnosis: "Mild hypertension",
    medicines: [{ name: "Amlodipine", dosage: "5 mg", duration: "30 days" }],
    notes: "Reduce salt intake and walk 30 minutes daily."
  });

  await MedicalReport.create({
    patient: patient._id,
    doctor: doctor._id,
    title: "ECG Report",
    reportType: "Cardiology",
    fileUrl: "https://example.com/reports/ecg.pdf",
    summary: "Normal sinus rhythm with mild tachycardia."
  });

  await EmergencyAlert.create({
    patient: patient._id,
    triggeredBy: admin._id,
    location: "Ward 3A",
    severity: "high",
    message: "Patient reported severe chest pain."
  });

  await Payment.create({
    patient: patient._id,
    appointment: appointment._id,
    amount: 1500,
    method: "upi",
    status: "paid",
    transactionId: "TXN-DEMO-001"
  });

  console.log("Seed completed");
  process.exit(0);
};

seed();
