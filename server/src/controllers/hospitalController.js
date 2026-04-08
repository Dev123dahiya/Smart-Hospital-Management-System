import cloudinary from "../config/cloudinary.js";
import Appointment from "../models/Appointment.js";
import EmergencyAlert from "../models/EmergencyAlert.js";
import MedicalReport from "../models/MedicalReport.js";
import PatientProfile from "../models/PatientProfile.js";
import Payment from "../models/Payment.js";
import Prescription from "../models/Prescription.js";
import User from "../models/User.js";
import { emitEmergencyCreated, emitQueueUpdated } from "../socket/socketHandlers.js";

const normalizeCsv = (value) =>
  value
    ?.split(",")
    .map((item) => item.trim())
    .filter(Boolean) || [];

export const getDashboardData = async (req, res) => {
  const [patients, doctors, appointments, alerts, payments] = await Promise.all([
    User.countDocuments({ role: "patient" }),
    User.countDocuments({ role: "doctor" }),
    Appointment.countDocuments(),
    EmergencyAlert.countDocuments({ status: "active" }),
    Payment.aggregate([
      { $match: { status: "paid" } },
      { $group: { _id: null, totalRevenue: { $sum: "$amount" } } }
    ])
  ]);

  const appointmentTrends = await Appointment.aggregate([
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$appointmentDate" } },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } },
    { $limit: 7 }
  ]);

  res.json({
    stats: {
      patients,
      doctors,
      appointments,
      activeAlerts: alerts,
      revenue: payments[0]?.totalRevenue || 0
    },
    appointmentTrends
  });
};

export const getDoctors = async (req, res) => {
  const doctors = await User.find({ role: "doctor" }).select("-password");
  res.json(doctors);
};

export const upsertPatientProfile = async (req, res) => {
  const payload = {
    age: req.body.age,
    bloodGroup: req.body.bloodGroup,
    gender: req.body.gender,
    allergies: normalizeCsv(req.body.allergies),
    chronicConditions: normalizeCsv(req.body.chronicConditions),
    emergencyContact: {
      name: req.body.emergencyContactName,
      phone: req.body.emergencyContactPhone,
      relation: req.body.emergencyContactRelation
    }
  };

  const profile = await PatientProfile.findOneAndUpdate(
    { user: req.user._id },
    { ...payload, user: req.user._id },
    { upsert: true, new: true }
  );

  res.json(profile);
};

export const bookAppointment = async (req, res) => {
  const { doctor, department, appointmentDate, symptoms } = req.body;
  const queueCount = await Appointment.countDocuments({
    doctor,
    appointmentDate: {
      $gte: new Date(new Date(appointmentDate).setHours(0, 0, 0, 0)),
      $lte: new Date(new Date(appointmentDate).setHours(23, 59, 59, 999))
    }
  });

  const appointment = await Appointment.create({
    patient: req.user._id,
    doctor,
    department,
    appointmentDate,
    symptoms,
    queueNumber: queueCount + 1
  });

  const populated = await appointment.populate("patient doctor", "name email department");
  emitQueueUpdated(req.app.get("io"), { doctorId: doctor, queueNumber: appointment.queueNumber });
  res.status(201).json(populated);
};

export const getAppointments = async (req, res) => {
  const filter = {};

  if (req.user.role === "doctor") {
    filter.doctor = req.user._id;
  }

  if (req.user.role === "patient") {
    filter.patient = req.user._id;
  }

  const appointments = await Appointment.find(filter)
    .populate("patient doctor", "name email department")
    .sort({ appointmentDate: 1 });

  res.json(appointments);
};

export const updateAppointmentStatus = async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    return res.status(404).json({ message: "Appointment not found" });
  }

  appointment.status = req.body.status || appointment.status;
  await appointment.save();

  emitQueueUpdated(req.app.get("io"), {
    doctorId: appointment.doctor.toString(),
    appointmentId: appointment._id,
    status: appointment.status,
    queueNumber: appointment.queueNumber
  });

  res.json(appointment);
};

export const createPrescription = async (req, res) => {
  const prescription = await Prescription.create({
    ...req.body,
    doctor: req.user._id
  });

  res.status(201).json(prescription);
};

export const getPrescriptions = async (req, res) => {
  const filter = req.user.role === "patient" ? { patient: req.user._id } : { doctor: req.user._id };
  const prescriptions = await Prescription.find(filter)
    .populate("patient doctor appointment", "name appointmentDate department")
    .sort({ createdAt: -1 });
  res.json(prescriptions);
};

export const uploadMedicalReport = async (req, res) => {
  let fileUrl = "";

  if (req.file && process.env.CLOUDINARY_CLOUD_NAME) {
    const upload = await cloudinary.uploader.upload(req.file.path, {
      folder: "smart-hospital/reports",
      resource_type: "auto"
    });
    fileUrl = upload.secure_url;
  } else if (req.body.fileUrl) {
    fileUrl = req.body.fileUrl;
  }

  const report = await MedicalReport.create({
    patient: req.body.patient || req.user._id,
    doctor: req.user.role === "doctor" ? req.user._id : req.body.doctor,
    title: req.body.title,
    reportType: req.body.reportType,
    summary: req.body.summary,
    fileUrl
  });

  res.status(201).json(report);
};

export const getMedicalReports = async (req, res) => {
  const filter = req.user.role === "patient" ? { patient: req.user._id } : {};
  const reports = await MedicalReport.find(filter)
    .populate("patient doctor", "name")
    .sort({ createdAt: -1 });
  res.json(reports);
};

export const createEmergencyAlert = async (req, res) => {
  const alert = await EmergencyAlert.create({
    patient: req.body.patient || null,
    triggeredBy: req.user._id,
    location: req.body.location,
    severity: req.body.severity,
    message: req.body.message
  });

  const populated = await alert.populate("patient triggeredBy", "name role");
  emitEmergencyCreated(req.app.get("io"), populated);
  res.status(201).json(populated);
};

export const getEmergencyAlerts = async (req, res) => {
  const alerts = await EmergencyAlert.find().populate("patient triggeredBy", "name role").sort({ createdAt: -1 });
  res.json(alerts);
};

export const markAlertResolved = async (req, res) => {
  const alert = await EmergencyAlert.findByIdAndUpdate(
    req.params.id,
    { status: "resolved" },
    { new: true }
  );
  res.json(alert);
};

export const createPayment = async (req, res) => {
  const payment = await Payment.create({
    patient: req.user._id,
    appointment: req.body.appointment || null,
    amount: req.body.amount,
    method: req.body.method,
    status: "paid",
    transactionId: `TXN-${Date.now()}`
  });
  res.status(201).json(payment);
};

export const getPayments = async (req, res) => {
  const filter = req.user.role === "patient" ? { patient: req.user._id } : {};
  const payments = await Payment.find(filter)
    .populate("patient appointment", "name appointmentDate")
    .sort({ createdAt: -1 });
  res.json(payments);
};
