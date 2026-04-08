import { useContext, useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";

const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000", {
  autoConnect: false
});

const AppointmentsPage = () => {
  const { user } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({
    doctor: "",
    department: "",
    appointmentDate: "",
    symptoms: ""
  });

  const fetchAppointments = async () => {
    const { data } = await api.get("/hospital/appointments");
    setAppointments(data);
  };

  useEffect(() => {
    fetchAppointments();
    api.get("/hospital/doctors").then(({ data }) => setDoctors(data));
  }, []);

  useEffect(() => {
    if (!user) {
      return undefined;
    }

    socket.connect();
    socket.emit("join-role", user.role);
    socket.on("queue:updated", () => {
      fetchAppointments();
    });

    return () => {
      socket.off("queue:updated");
      socket.disconnect();
    };
  }, [user]);

  const liveQueue = useMemo(
    () => appointments.filter((appointment) => appointment.status !== "completed"),
    [appointments]
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    await api.post("/hospital/appointments", form);
    setForm({ doctor: "", department: "", appointmentDate: "", symptoms: "" });
    fetchAppointments();
  };

  const updateStatus = async (id, status) => {
    await api.patch(`/hospital/appointments/${id}`, { status });
    fetchAppointments();
  };

  return (
    <section className="two-column">
      {user?.role === "patient" && (
        <article className="panel">
          <div className="panel-header">
            <h2>Book Appointment</h2>
            <p>Select a doctor and reserve a queue slot.</p>
          </div>
          <form className="stack-form" onSubmit={handleSubmit}>
            <select value={form.doctor} onChange={(e) => setForm({ ...form, doctor: e.target.value })} required>
              <option value="">Choose doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  {doctor.name} - {doctor.department}
                </option>
              ))}
            </select>
            <input
              placeholder="Department"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              required
            />
            <input
              type="datetime-local"
              value={form.appointmentDate}
              onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })}
              required
            />
            <textarea
              placeholder="Symptoms"
              value={form.symptoms}
              onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
            />
            <button type="submit">Book Now</button>
          </form>
        </article>
      )}

      <article className="panel">
        <div className="panel-header">
          <h2>Live Queue</h2>
          <p>Real-time patient flow and appointment status.</p>
        </div>
        <div className="card-list">
          {liveQueue.map((appointment) => (
            <div className="list-card" key={appointment._id}>
              <div>
                <strong>{appointment.patient?.name}</strong>
                <p>
                  {new Date(appointment.appointmentDate).toLocaleString()} | Queue #{appointment.queueNumber}
                </p>
                <p>Status: {appointment.status}</p>
              </div>
              {user?.role !== "patient" && (
                <div className="inline-actions">
                  <button type="button" onClick={() => updateStatus(appointment._id, "in_queue")}>
                    Call In
                  </button>
                  <button type="button" onClick={() => updateStatus(appointment._id, "completed")}>
                    Complete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </article>
    </section>
  );
};

export default AppointmentsPage;
