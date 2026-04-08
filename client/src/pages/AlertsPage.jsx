import { useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";

const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000", {
  autoConnect: false
});

const AlertsPage = () => {
  const { user } = useContext(AuthContext);
  const [alerts, setAlerts] = useState([]);
  const [form, setForm] = useState({ location: "", severity: "high", message: "" });

  const fetchAlerts = async () => {
    const { data } = await api.get("/hospital/alerts");
    setAlerts(data);
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  useEffect(() => {
    if (!user) {
      return undefined;
    }

    socket.connect();
    socket.emit("join-role", user.role);
    socket.on("emergency:created", (payload) => {
      setAlerts((current) => [payload, ...current]);
    });

    return () => {
      socket.off("emergency:created");
      socket.disconnect();
    };
  }, [user]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    await api.post("/hospital/alerts", form);
    setForm({ location: "", severity: "high", message: "" });
    fetchAlerts();
  };

  const resolveAlert = async (id) => {
    await api.patch(`/hospital/alerts/${id}/resolve`);
    fetchAlerts();
  };

  return (
    <section className="two-column">
      <article className="panel emergency-panel">
        <div className="panel-header">
          <h2>Emergency Alert Console</h2>
          <p>Broadcast urgent incidents across clinical and admin teams instantly.</p>
        </div>
        <form className="stack-form" onSubmit={handleSubmit}>
          <input
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            required
          />
          <select value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
          <textarea
            placeholder="Emergency details"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            required
          />
          <button type="submit">Send Alert</button>
        </form>
      </article>

      <article className="panel">
        <div className="panel-header">
          <h2>Incident Feed</h2>
          <p>Active and resolved emergencies appear here in real time.</p>
        </div>
        <div className="card-list">
          {alerts.map((alert) => (
            <div className={`list-card ${alert.status === "active" ? "danger" : ""}`} key={alert._id}>
              <div>
                <strong>
                  {alert.severity?.toUpperCase()} | {alert.location}
                </strong>
                <p>{alert.message}</p>
                <p>
                  Triggered by {alert.triggeredBy?.name} | Status: {alert.status}
                </p>
              </div>
              {user?.role !== "patient" && alert.status === "active" && (
                <button type="button" onClick={() => resolveAlert(alert._id)}>
                  Resolve
                </button>
              )}
            </div>
          ))}
        </div>
      </article>
    </section>
  );
};

export default AlertsPage;
