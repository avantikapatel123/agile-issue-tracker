function ErrorMessage({ message = "Something went wrong. Please try again." }) {
  return (
    <div className="error-container">
      <span className="error-icon">⚠️</span>
      <p className="error-message">{message}</p>
    </div>
  );
}

export default ErrorMessage;
