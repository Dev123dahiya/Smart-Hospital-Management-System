import express from "express";
import multer from "multer";
import {
  bookAppointment,
  createEmergencyAlert,
  createPayment,
  createPrescription,
  getAppointments,
  getDashboardData,
  getDoctors,
  getEmergencyAlerts,
  getMedicalReports,
  getPayments,
  getPrescriptions,
  markAlertResolved,
  updateAppointmentStatus,
  uploadMedicalReport,
  upsertPatientProfile
} from "../controllers/hospitalController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const upload = multer({ dest: "uploads/" });
const router = express.Router();

router.use(protect);

router.get("/dashboard", getDashboardData);
router.get("/doctors", getDoctors);
router.put("/patient-profile", authorize("patient"), upsertPatientProfile);

router
  .route("/appointments")
  .get(getAppointments)
  .post(authorize("patient"), bookAppointment);

router.patch("/appointments/:id", authorize("doctor", "admin"), updateAppointmentStatus);

router
  .route("/prescriptions")
  .get(getPrescriptions)
  .post(authorize("doctor"), createPrescription);

router
  .route("/reports")
  .get(getMedicalReports)
  .post(authorize("doctor"), upload.single("file"), uploadMedicalReport);

router
  .route("/alerts")
  .get(getEmergencyAlerts)
  .post(createEmergencyAlert);

router.patch("/alerts/:id/resolve", authorize("doctor", "admin"), markAlertResolved);

router
  .route("/payments")
  .get(getPayments)
  .post(authorize("patient"), createPayment);

export default router;
