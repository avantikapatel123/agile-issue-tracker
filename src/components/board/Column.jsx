import React from "react";
import TicketCard from "../ticket/TicketCard";
import { useDroppable } from "@dnd-kit/core";

const getStatusEmoji = (status) => {
  switch (status) {
    case "todo":
      return "📝";
    case "in-progress":
      return "⏳";
    case "done":
      return "✅";
    default:
      return "📋";
  }
};

const Column = React.memo(
  function Column({ title, status, tickets = [], onTicketClick, emptyMessage = "No tickets yet 💤" }) {
    const { setNodeRef } = useDroppable({
      id: status,
    });

    return (
      <div
        ref={setNodeRef}
        className="board-column"
      >
        <div className="column-header">
          <h2 className="column-title">
            <span style={{ marginRight: "6px" }}>{getStatusEmoji(status)}</span>
            {title}
          </h2>
          <span className="ticket-count">{tickets.length}</span>
        </div>
        
        <div className="tickets-list">
          {tickets.length > 0 ? (
            tickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                onClick={onTicketClick}
              />
            ))
          ) : (
            <p className="no-tickets-message">{emptyMessage}</p>
          )}
        </div>
      </div>
    );
  },
  (prevProps, nextProps) => {
   
    if (prevProps.title !== nextProps.title) return false;
    if (prevProps.status !== nextProps.status) return false;
    if (prevProps.onTicketClick !== nextProps.onTicketClick) return false;
    if (prevProps.emptyMessage !== nextProps.emptyMessage) return false;

    
    if (prevProps.tickets.length !== nextProps.tickets.length) return false;
    for (let i = 0; i < prevProps.tickets.length; i++) {
      if (prevProps.tickets[i] !== nextProps.tickets[i]) return false;
    }

    return true;
  }
);

export default Column;
