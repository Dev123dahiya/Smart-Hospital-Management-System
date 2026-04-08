import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";

const blankMedicine = { name: "", dosage: "", duration: "" };

const PrescriptionsPage = () => {
  const { user } = useContext(AuthContext);
  const [prescriptions, setPrescriptions] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({
    appointment: "",
    patient: "",
    diagnosis: "",
    notes: "",
    medicines: [blankMedicine]
  });

  const fetchPrescriptions = async () => {
    const { data } = await api.get("/hospital/prescriptions");
    setPrescriptions(data);
  };

  useEffect(() => {
    fetchPrescriptions();
    if (user?.role === "doctor") {
      api.get("/hospital/appointments").then(({ data }) => setAppointments(data));
    }
  }, [user?.role]);

  const handleMedicineChange = (index, field, value) => {
    const medicines = [...form.medicines];
    medicines[index] = { ...medicines[index], [field]: value };
    setForm({ ...form, medicines });
  };

  const handleAppointmentChange = (appointmentId) => {
    const appointment = appointments.find((item) => item._id === appointmentId);
    setForm({
      ...form,
      appointment: appointmentId,
      patient: appointment?.patient?._id || ""
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await api.post("/hospital/prescriptions", form);
    setForm({ appointment: "", patient: "", diagnosis: "", notes: "", medicines: [blankMedicine] });
    fetchPrescriptions();
  };

  return (
    <section className="two-column">
      {user?.role === "doctor" && (
        <article className="panel">
          <div className="panel-header">
            <h2>Create Prescription</h2>
            <p>Upload treatment details immediately after consultation.</p>
          </div>
          <form className="stack-form" onSubmit={handleSubmit}>
            <select value={form.appointment} onChange={(e) => handleAppointmentChange(e.target.value)} required>
              <option value="">Select appointment</option>
              {appointments.map((appointment) => (
                <option key={appointment._id} value={appointment._id}>
                  {appointment.patient?.name} | {new Date(appointment.appointmentDate).toLocaleString()}
                </option>
              ))}
            </select>
            <input
              placeholder="Diagnosis"
              value={form.diagnosis}
              onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
              required
            />
            {form.medicines.map((medicine, index) => (
              <div className="inline-fields" key={`${medicine.name}-${index}`}>
                <input
                  placeholder="Medicine"
                  value={medicine.name}
                  onChange={(e) => handleMedicineChange(index, "name", e.target.value)}
                />
                <input
                  placeholder="Dosage"
                  value={medicine.dosage}
                  onChange={(e) => handleMedicineChange(index, "dosage", e.target.value)}
                />
                <input
                  placeholder="Duration"
                  value={medicine.duration}
                  onChange={(e) => handleMedicineChange(index, "duration", e.target.value)}
                />
              </div>
            ))}
            <button
              type="button"
              className="secondary"
              onClick={() => setForm({ ...form, medicines: [...form.medicines, blankMedicine] })}
            >
              Add Medicine
            </button>
            <textarea
              placeholder="Doctor notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
            <button type="submit">Save Prescription</button>
          </form>
        </article>
      )}

      <article className="panel">
        <div className="panel-header">
          <h2>Prescription History</h2>
          <p>Searchable treatment records for follow-up care.</p>
        </div>
        <div className="card-list">
          {prescriptions.map((prescription) => (
            <div className="list-card" key={prescription._id}>
              <div>
                <strong>{prescription.diagnosis}</strong>
                <p>
                  Patient: {prescription.patient?.name} | Doctor: {prescription.doctor?.name}
                </p>
                <p>{prescription.medicines.map((item) => `${item.name} (${item.dosage})`).join(", ")}</p>
                <p>{prescription.notes}</p>
              </div>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
};

export default PrescriptionsPage;
