import axios from "axios";

const API_URL = "http://localhost:3001/tickets";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getTickets() {
  await delay(500); // Simulate network delay
  const response = await axios.get(API_URL);
  return response.data;
}

export async function createTicket(ticketData) {
  await delay(500); // Simulate network delay
  
  // If title or description has 'fail', trigger a deterministic error to test failure cases
  if (
    ticketData.title?.toLowerCase().includes("fail") ||
    ticketData.description?.toLowerCase().includes("fail")
  ) {
    throw new Error("Simulated API failure for ticket creation");
  }

  const response = await axios.post(API_URL, ticketData);
  return response.data;
}

export async function updateTicket(ticket) {
  await delay(500); // Simulate network delay
  
  if (
    ticket.title?.toLowerCase().includes("fail") ||
    ticket.description?.toLowerCase().includes("fail")
  ) {
    throw new Error("Simulated API failure for ticket update");
  }

  const response = await axios.put(`${API_URL}/${ticket.id}`, ticket);
  return response.data;
}

export async function updateTicketStatus({ id, status }) {
  await delay(500); // Simulate network delay
  
  // Fetch current ticket first to check for simulated failure condition
  const getResponse = await axios.get(`${API_URL}/${id}`);
  const ticket = getResponse.data;
  
  if (ticket.title?.toLowerCase().includes("fail")) {
    throw new Error("Simulated API failure for status transition");
  }

  const response = await axios.patch(`${API_URL}/${id}`, { status });
  return response.data;
}

export async function deleteTicket(id) {
  await delay(500); // Simulate network delay
  await axios.delete(`${API_URL}/${id}`);
  return id;
}

export const ticketsQueryOptions = {
  queryKey: ["tickets"],
  queryFn: getTickets
};
