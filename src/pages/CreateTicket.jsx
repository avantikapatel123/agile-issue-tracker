/* eslint-disable react-refresh/only-export-components */
import { Form, redirect, Link, useActionData, useNavigation } from "react-router-dom";
import { createTicket } from "../services/api";
import { queryClient } from "../main";
import ErrorMessage from "../components/common/ErrorMessage";

export async function action({ request }) {
  const formData = await request.formData();
  const title = formData.get("title")?.trim();
  const description = formData.get("description")?.trim();
  const priority = formData.get("priority") || "medium";
  const assignee = formData.get("assignee")?.trim();
  
  const errors = {};
  if (!title || title.length < 3) {
    errors.title = "Title must be at least 3 characters long.";
  }
  if (!assignee || assignee.length < 2) {
    errors.assignee = "Assignee name must be at least 2 characters long.";
  }
  if (description && description.length > 500) {
    errors.description = "Description cannot exceed 500 characters.";
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  const ticketData = {
    title,
    description,
    priority,
    assignee,
    status: "todo"
  };

  try {
    await createTicket(ticketData);
    await queryClient.invalidateQueries({ queryKey: ["tickets"] });
    return redirect("/?created=true");
  } catch (error) {
    console.error("Error creating ticket:", error);
    return { error: error.message };
  }
}

function CreateTicket() {
  const actionData = useActionData();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  return (
    <div className="create-ticket-container">
      <h2 className="form-title">Create New Ticket</h2>
      
      {actionData?.error && <ErrorMessage message={actionData.error} />}
      
      <Form method="post" className="ticket-form">
        <div className="form-group">
          <label htmlFor="title" className="form-label">
            Title
          </label>
          <input
            id="title"
            name="title"
            type="text"
            className={`form-input ${actionData?.errors?.title ? "is-invalid" : ""}`}
            required
            placeholder="e.g. Implement authentication"
          />
          {actionData?.errors?.title && (
            <p className="input-error-msg">{actionData.errors.title}</p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="description" className="form-label">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            className={`form-textarea ${actionData?.errors?.description ? "is-invalid" : ""}`}
            rows="4"
            placeholder="Describe the issue details..."
          />
          {actionData?.errors?.description && (
            <p className="input-error-msg">{actionData.errors.description}</p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="priority" className="form-label">
            Priority
          </label>
          <select
            id="priority"
            name="priority"
            className="form-select"
            defaultValue="medium"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="assignee" className="form-label">
            Assignee
          </label>
          <input
            id="assignee"
            name="assignee"
            type="text"
            className={`form-input ${actionData?.errors?.assignee ? "is-invalid" : ""}`}
            required
            placeholder="e.g. John Doe"
          />
          {actionData?.errors?.assignee && (
            <p className="input-error-msg">{actionData.errors.assignee}</p>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Ticket"}
          </button>
          
          <Link to="/" className="btn-secondary">
            Cancel
          </Link>
        </div>
      </Form>
    </div>
  );
}

export default CreateTicket;