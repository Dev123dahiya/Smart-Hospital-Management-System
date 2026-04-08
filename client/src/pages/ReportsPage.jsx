import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";

const ReportsPage = () => {
  const { user } = useContext(AuthContext);
  const [reports, setReports] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({
    patient: "",
    title: "",
    reportType: "",
    fileUrl: "",
    summary: ""
  });

  const fetchReports = async () => {
    const { data } = await api.get("/hospital/reports");
    setReports(data);
  };

  useEffect(() => {
    fetchReports();
    if (user?.role !== "patient") {
      api.get("/hospital/appointments").then(({ data }) => setAppointments(data));
    }
  }, [user?.role]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    await api.post("/hospital/reports", form);
    setForm({ patient: "", title: "", reportType: "", fileUrl: "", summary: "" });
    fetchReports();
  };

  return (
    <section className="two-column">
      {user?.role !== "patient" && (
        <article className="panel">
          <div className="panel-header">
            <h2>Upload Medical Report</h2>
            <p>Add scans, lab results, and doctor summaries.</p>
          </div>
          <form className="stack-form" onSubmit={handleSubmit}>
            <select value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })} required>
              <option value="">Select patient</option>
              {appointments.map((appointment) => (
                <option key={appointment._id} value={appointment.patient?._id}>
                  {appointment.patient?.name}
                </option>
              ))}
            </select>
            <input
              placeholder="Report title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
            <input
              placeholder="Report type"
              value={form.reportType}
              onChange={(e) => setForm({ ...form, reportType: e.target.value })}
              required
            />
            <input
              placeholder="Cloudinary or file URL"
              value={form.fileUrl}
              onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
            />
            <textarea
              placeholder="Clinical summary"
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
            />
            <button type="submit">Save Report</button>
          </form>
        </article>
      )}

      <article className="panel">
        <div className="panel-header">
          <h2>Medical History</h2>
          <p>Reports are stored in reverse chronological order for easy review.</p>
        </div>
        <div className="card-list">
          {reports.map((report) => (
            <div className="list-card" key={report._id}>
              <div>
                <strong>{report.title}</strong>
                <p>
                  {report.reportType} | Patient: {report.patient?.name} | Doctor: {report.doctor?.name}
                </p>
                <p>{report.summary}</p>
                {report.fileUrl && (
                  <a href={report.fileUrl} target="_blank" rel="noreferrer">
                    Open Report
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
};

export default ReportsPage;
