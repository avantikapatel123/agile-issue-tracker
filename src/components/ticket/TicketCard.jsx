import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

const TicketCard = React.memo(function TicketCard({ ticket, onClick }) {
  const { title, description, priority, assignee } = ticket;
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: ticket.id,
  });

  const style = {
    transform: transform ? CSS.Translate.toString(transform) : undefined,
    opacity: isDragging ? 0.55 : undefined,
    cursor: isDragging ? "grabbing" : "grab",
    zIndex: isDragging ? 9999 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`ticket-card priority-${priority.toLowerCase()}`}
      onClick={() => onClick(ticket)}
    >
      <div className="ticket-card-header">
        <span className={`priority-badge priority-${priority.toLowerCase()}`}>
          {priority}
        </span>
        <span className="ticket-id">#{ticket.id}</span>
      </div>
      <h3 className="ticket-title">{title}</h3>
      <p className="ticket-description">{description}</p>
      <div className="ticket-card-footer">
        <span className="ticket-assignee">👤 {assignee}</span>
      </div>
    </div>
  );
});

export default TicketCard;
