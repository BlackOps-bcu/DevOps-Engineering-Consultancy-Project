export const STATUS = ['Open', 'In Progress', 'Resolved'];
export const PRIORITY = ['Low', 'Normal', 'High'];

export function ticketCounts(tickets) {
  return {
    total: tickets.length,
    open: tickets.filter((ticket) => ticket.status === 'Open').length,
    resolved: tickets.filter((ticket) => ticket.status === 'Resolved').length,
  };
}
