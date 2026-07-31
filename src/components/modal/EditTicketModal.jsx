import { useEffect, useRef, useState } from "react";

function EditTicketModal({ ticket, onClose, onSave, onDelete }) {
  const titleInputRef = useRef(null);
  const [formData, setFormData] = useState({ ...ticket });
  const [errors, setErrors] = useState({});

  
  useEffect(() => {
    if (titleInputRef.current) {
      titleInputRef.current.focus();
    }
  }, []);


  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
    
   
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const validationErrors = {};
    const trimmedTitle = formData.title?.trim();
    const trimmedAssignee = formData.assignee?.trim();
    const trimmedDescription = formData.description?.trim();

    if (!trimmedTitle || trimmedTitle.length < 3) {
      validationErrors.title = "Title must be at least 3 characters long.";
    }
    if (!trimmedAssignee || trimmedAssignee.length < 2) {
      validationErrors.assignee = "Assignee name must be at least 2 characters long.";
    }
    if (trimmedDescription && trimmedDescription.length > 500) {
      validationErrors.description = "Description cannot exceed 500 characters.";
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    onSave({
      ...formData,
      title: trimmedTitle,
      assignee: trimmedAssignee,
      description: trimmedDescription
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Edit Ticket</h3>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="ticket-form" noValidate>
          <div className="form-group">
            <label htmlFor="modal-title" className="form-label">
              Title
            </label>
            <input
              id="modal-title"
              name="title"
              type="text"
              className={`form-input ${errors.title ? "is-invalid" : ""}`}
              ref={titleInputRef}
              value={formData.title}
              onChange={handleChange}
              required
            />
            {errors.title && (
              <p className="input-error-msg">{errors.title}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="modal-description" className="form-label">
              Description
            </label>
            <textarea
              id="modal-description"
              name="description"
              className={`form-textarea ${errors.description ? "is-invalid" : ""}`}
              rows="3"
              value={formData.description || ""}
              onChange={handleChange}
            />
            {errors.description && (
              <p className="input-error-msg">{errors.description}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="modal-priority" className="form-label">
              Priority
            </label>
            <select
              id="modal-priority"
              name="priority"
              className="form-select"
              value={formData.priority}
              onChange={handleChange}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="modal-status" className="form-label">
              Status
            </label>
            <select
              id="modal-status"
              name="status"
              className="form-select"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="modal-assignee" className="form-label">
              Assignee
            </label>
            <input
              id="modal-assignee"
              name="assignee"
              type="text"
              className={`form-input ${errors.assignee ? "is-invalid" : ""}`}
              value={formData.assignee}
              onChange={handleChange}
              required
            />
            {errors.assignee && (
              <p className="input-error-msg">{errors.assignee}</p>
            )}
          </div>

          <div className="modal-actions">
            <button type="submit" className="btn-primary">
              Save
            </button>

            <button
              type="button"
              className="btn-delete"
              onClick={() => onDelete(formData.id)}
            >
              Delete
            </button>

            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditTicketModal;
