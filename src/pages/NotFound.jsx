import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="not-found-container">
      <div className="not-found-icon">🛸</div>
      <div className="not-found-code">404</div>
      <h2 className="not-found-title">Lost in Space?</h2>
      <p className="not-found-text">
        The page you are looking for might have been removed, had its name changed,
        or is temporarily unavailable. Let's get you back on track!
      </p>
      <Link to="/" className="create-ticket-link-btn" style={{ marginTop: "12px" }}>
        🚀 Go Back to Board
      </Link>
    </div>
  );
}

export default NotFound;