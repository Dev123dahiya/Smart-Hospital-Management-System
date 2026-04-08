import { Link, NavLink, useNavigate } from "react-router-dom";

const Layout = ({ user, logout, children }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="shell">
      <aside className="sidebar">
        <Link className="brand" to="/">
          Smart Hospital
        </Link>
        <p className="sidebar-copy">Real-time care coordination for patients, doctors, and admins.</p>
        <nav className="nav">
          <NavLink to="/">Dashboard</NavLink>
          <NavLink to="/appointments">Appointments</NavLink>
          <NavLink to="/prescriptions">Prescriptions</NavLink>
          <NavLink to="/reports">Medical Reports</NavLink>
          <NavLink to="/alerts">Emergency Alerts</NavLink>
          <NavLink to="/payments">Payments</NavLink>
          {user?.role === "patient" && <NavLink to="/profile">Medical Profile</NavLink>}
        </nav>
        <button className="ghost-button" onClick={handleLogout}>
          Logout
        </button>
      </aside>
      <main className="content">
        <header className="topbar">
          <div>
            <h1>{user?.role?.toUpperCase()} Dashboard</h1>
            <p>Welcome back, {user?.name}</p>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
};

export default Layout;
