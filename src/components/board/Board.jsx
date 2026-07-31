import { useState, useCallback, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { DndContext, useSensor, useSensors, PointerSensor } from "@dnd-kit/core";
import { ticketsQueryOptions, updateTicketStatus, updateTicket, deleteTicket } from "../../services/api.js";
import Column from "./Column";
import Loader from "../common/Loader";
import ErrorMessage from "../common/ErrorMessage";
import EditTicketModal from "../modal/EditTicketModal";
import { useToast } from "../../context/ToastContext.jsx";

const priorityWeight = {
  high: 3,
  medium: 2,
  low: 1
};

function Board() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToast } = useToast();
  
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("id-desc");

  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, 
      },
    })
  );

  const { data: tickets, isLoading, isError, error } = useQuery(ticketsQueryOptions);

  
  useEffect(() => {
    if (searchParams.get("created") === "true") {
      addToast("Ticket created successfully! 🎉", "success");
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams, addToast]);

  
  const { mutate: updateStatus } = useMutation({
    mutationFn: updateTicketStatus,
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ["tickets"] });
      const previousTickets = queryClient.getQueryData(["tickets"]);

      queryClient.setQueryData(["tickets"], (old) => {
        if (!old) return [];
        return old.map((t) => (t.id === id ? { ...t, status } : t));
      });

      return { previousTickets };
    },
    onError: (err, variables, context) => {
      if (context?.previousTickets) {
        queryClient.setQueryData(["tickets"], context.previousTickets);
      }
      addToast(`Failed to move ticket: ${err.message}`, "error");
    },
    onSuccess: (data) => {
      addToast(`Ticket status updated to "${data.status.replace("-", " ")}"!`, "success");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    }
  });

 
  const { mutate: updateDetails } = useMutation({
    mutationFn: updateTicket,
    onMutate: async (updatedTicket) => {
      await queryClient.cancelQueries({ queryKey: ["tickets"] });
      const previousTickets = queryClient.getQueryData(["tickets"]);

      queryClient.setQueryData(["tickets"], (old) => {
        if (!old) return [];
        return old.map((t) => (t.id === updatedTicket.id ? updatedTicket : t));
      });

      setSelectedTicket(null);
      return { previousTickets };
    },
    onError: (err, variables, context) => {
      if (context?.previousTickets) {
        queryClient.setQueryData(["tickets"], context.previousTickets);
      }
      addToast(`Failed to update ticket: ${err.message}`, "error");
    },
    onSuccess: () => {
      addToast("Ticket updated successfully! 📝", "success");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    }
  });

  // Mutation for deleting a ticket - OPTIMISTIC UI
  const { mutate: deleteTicketMut } = useMutation({
    mutationFn: deleteTicket,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["tickets"] });
      const previousTickets = queryClient.getQueryData(["tickets"]);

      queryClient.setQueryData(["tickets"], (old) => {
        if (!old) return [];
        return old.filter((t) => t.id !== id);
      });

      setSelectedTicket(null);
      return { previousTickets };
    },
    onError: (err, variables, context) => {
      if (context?.previousTickets) {
        queryClient.setQueryData(["tickets"], context.previousTickets);
      }
      addToast(`Failed to delete ticket: ${err.message}`, "error");
    },
    onSuccess: () => {
      addToast("Ticket deleted successfully! 🗑️", "success");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    }
  });

 
  const handleTicketClick = useCallback((ticket) => {
    setSelectedTicket(ticket);
  }, []);

  const handleDragEnd = useCallback((event) => {
    const { active, over } = event;
    if (!over) return;

    const ticketId = active.id;
    const newStatus = over.id; 

    const ticket = tickets?.find((t) => t.id === ticketId);
    if (ticket && ticket.status !== newStatus) {
      updateStatus({ id: ticketId, status: newStatus });
    }
  }, [tickets, updateStatus]);

  const handleSave = useCallback((updatedTicket) => {
    updateDetails(updatedTicket);
  }, [updateDetails]);

  const handleDelete = useCallback((id) => {
    if (window.confirm("Are you sure you want to delete this ticket?")) {
      deleteTicketMut(id);
    }
  }, [deleteTicketMut]);

 
  const stats = useMemo(() => {
    const total = tickets?.length || 0;
    const todo = tickets?.filter((t) => t.status === "todo").length || 0;
    const inProgress = tickets?.filter((t) => t.status === "in-progress").length || 0;
    const done = tickets?.filter((t) => t.status === "done").length || 0;
    const highPriority = tickets?.filter((t) => t.priority === "high").length || 0;

    return { total, todo, inProgress, done, highPriority };
  }, [tickets]);

  
  const uniqueAssignees = useMemo(() => {
    if (!tickets) return [];
    return Array.from(new Set(tickets.map((t) => t.assignee).filter(Boolean))).sort();
  }, [tickets]);

  
  const filteredAndSortedTickets = useMemo(() => {
    if (!tickets) return [];

    return tickets
      .filter((ticket) => {
        const matchesSearch =
          ticket.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ticket.description?.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesPriority =
          priorityFilter === "all" || ticket.priority === priorityFilter;

        const matchesAssignee =
          assigneeFilter === "all" || ticket.assignee === assigneeFilter;

        return matchesSearch && matchesPriority && matchesAssignee;
      })
      .sort((a, b) => {
        if (sortBy === "id-desc") {
          const idA = isNaN(a.id) ? a.id : Number(a.id);
          const idB = isNaN(b.id) ? b.id : Number(b.id);
          if (typeof idA === "number" && typeof idB === "number") {
            return idB - idA;
          }
          return String(b.id).localeCompare(String(a.id));
        }
        if (sortBy === "id-asc") {
          const idA = isNaN(a.id) ? a.id : Number(a.id);
          const idB = isNaN(b.id) ? b.id : Number(b.id);
          if (typeof idA === "number" && typeof idB === "number") {
            return idA - idB;
          }
          return String(a.id).localeCompare(String(b.id));
        }
        if (sortBy === "priority-desc") {
          const weightA = priorityWeight[a.priority] || 0;
          const weightB = priorityWeight[b.priority] || 0;
          return weightB - weightA;
        }
        if (sortBy === "priority-asc") {
          const weightA = priorityWeight[a.priority] || 0;
          const weightB = priorityWeight[b.priority] || 0;
          return weightA - weightB;
        }
        return 0;
      });
  }, [tickets, searchQuery, priorityFilter, assigneeFilter, sortBy]);

 
  const todoTickets = useMemo(() => filteredAndSortedTickets.filter((t) => t.status === "todo"), [filteredAndSortedTickets]);
  const inProgressTickets = useMemo(() => filteredAndSortedTickets.filter((t) => t.status === "in-progress"), [filteredAndSortedTickets]);
  const doneTickets = useMemo(() => filteredAndSortedTickets.filter((t) => t.status === "done"), [filteredAndSortedTickets]);

  const isFiltersActive = searchQuery !== "" || priorityFilter !== "all" || assigneeFilter !== "all";
  const emptyMessage = isFiltersActive ? "No matching tickets 🔍" : "No tickets yet 💤";

  if (isLoading) {
    return <Loader />;
  }

  if (isError) {
    return <ErrorMessage message={error?.message} />;
  }

  return (
    <div className="board-wrapper">
      <div className="board-header">
        <h1 className="board-title">Agile Board</h1>
        <Link to="/create-ticket" className="create-ticket-link-btn">
          + Create Ticket
        </Link>
      </div>


      <div className="stats-container">
        <div className="stat-card">
          <span className="stat-label">Total Issues</span>
          <span className="stat-value">{stats.total}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">📝 To Do</span>
          <span className="stat-value todo-val">{stats.todo}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">⏳ In Progress</span>
          <span className="stat-value progress-val">{stats.inProgress}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">✅ Done</span>
          <span className="stat-value done-val">{stats.done}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">🔥 High Priority</span>
          <span className="stat-value high-val">{stats.highPriority}</span>
        </div>
      </div>

      <div className="filters-container">
        <div className="search-wrapper">
          <svg
            className="search-icon-svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search tickets by title or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="priority-filter" className="form-label" style={{ minWidth: "fit-content" }}>
            Priority:
          </label>
          <select
            id="priority-filter"
            className="filter-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="all">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="assignee-filter" className="form-label" style={{ minWidth: "fit-content" }}>
            Assignee:
          </label>
          <select
            id="assignee-filter"
            className="filter-select"
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
          >
            <option value="all">All Assignees</option>
            {uniqueAssignees.map((assignee) => (
              <option key={assignee} value={assignee}>
                {assignee}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="sort-by" className="form-label" style={{ minWidth: "fit-content" }}>
            Sort By:
          </label>
          <select
            id="sort-by"
            className="filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="id-desc">Newest First</option>
            <option value="id-asc">Oldest First</option>
            <option value="priority-desc">Priority: High to Low</option>
            <option value="priority-asc">Priority: Low to High</option>
          </select>
        </div>
      </div>

      
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="board-columns-container">
          <Column
            title="To Do"
            status="todo"
            tickets={todoTickets}
            onTicketClick={handleTicketClick}
            emptyMessage={emptyMessage}
          />
          
          <Column
            title="In Progress"
            status="in-progress"
            tickets={inProgressTickets}
            onTicketClick={handleTicketClick}
            emptyMessage={emptyMessage}
          />
          
          <Column
            title="Done"
            status="done"
            tickets={doneTickets}
            onTicketClick={handleTicketClick}
            emptyMessage={emptyMessage}
          />
        </div>
      </DndContext>

      {selectedTicket && (
        <EditTicketModal
          ticket={selectedTicket}
          onClose={() => setSelectedTicket(null)}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

export default Board;