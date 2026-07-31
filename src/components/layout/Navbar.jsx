import { Link, NavLink } from "react-router-dom";

function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-logo">
        <Link to="/">⚡ AgileTracker 🚀</Link>
      </div>
      <nav className="navbar-nav">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `navbar-link ${isActive ? "active" : ""}`
          }
        >
          📋 Board
        </NavLink>
        <NavLink
          to="/create-ticket"
          className={({ isActive }) =>
            `navbar-link ${isActive ? "active" : ""}`
          }
        >
          ➕ Create Ticket
        </NavLink>
      </nav>
    </header>
  );
}

export default Navbar;