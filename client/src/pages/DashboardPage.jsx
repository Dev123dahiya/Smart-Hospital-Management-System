import { useEffect, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../api/api";
import StatCard from "../components/StatCard";

const DashboardPage = () => {
  const [dashboard, setDashboard] = useState({ stats: {}, appointmentTrends: [] });

  useEffect(() => {
    const fetchDashboard = async () => {
      const { data } = await api.get("/hospital/dashboard");
      setDashboard(data);
    };

    fetchDashboard();
  }, []);

  return (
    <section className="dashboard-grid">
      <div className="stats-grid">
        <StatCard label="Patients" value={dashboard.stats.patients || 0} accent="#c1121f" />
        <StatCard label="Doctors" value={dashboard.stats.doctors || 0} accent="#669bbc" />
        <StatCard label="Appointments" value={dashboard.stats.appointments || 0} accent="#386641" />
        <StatCard label="Revenue" value={`Rs. ${dashboard.stats.revenue || 0}`} accent="#f4a261" />
      </div>

      <article className="panel chart-panel">
        <div className="panel-header">
          <h2>Appointment Analytics</h2>
          <p>Seven-day booking trend for quick admin visibility.</p>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={dashboard.appointmentTrends}>
            <defs>
              <linearGradient id="appointments" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#c1121f" stopOpacity={0.7} />
                <stop offset="95%" stopColor="#c1121f" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <XAxis dataKey="_id" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Area type="monotone" dataKey="count" stroke="#c1121f" fill="url(#appointments)" />
          </AreaChart>
        </ResponsiveContainer>
      </article>
    </section>
  );
};

export default DashboardPage;
