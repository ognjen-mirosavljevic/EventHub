export interface Statistics {
  totalUsers: number;
  totalVisitors: number;
  totalOrganizers: number;
  totalAdmins: number;
  blockedUsers: number;

  totalEvents: number;
  approvedEvents: number;
  pendingEvents: number;
  rejectedEvents: number;

  totalReservations: number;
  activeReservations: number;
  cancelledReservations: number;

  totalReservedSeats: number;
  totalRevenue: number;
}