export const USER_ROLES = ["ADMIN", "OPERATOR", "PASSENGER"] as const;

export type UserRole = (typeof USER_ROLES)[number];

/** Public user shape returned by the API (never includes passwordHash). */
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface SignInRequest {
  email: string;
  password: string;
}

export interface SignUpRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  user: User;
}

/** Error envelope returned by the backend: `{ error: { code, message, requestId } }`. */
export interface ApiError {
  code: string;
  message: string;
  requestId: string;
}

export interface Money {
  amountMinor: number;
  currency: "BDT";
}

/** Public train shape returned by `GET /api/v1/train`. */
export interface Train {
  _id: string;
  name: string;
  number: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  timezone: string;
  fare: Money;
  capacity: number;
  confirmedCount: number;
}

export interface BookingTicket {
  passengerName: string;
}

export type BookingStatus = "PENDING_PAYMENT" | "CONFIRMED" | "PAID_UNCONFIRMED";

/** Booking shape returned by the booking APIs. */
export interface Booking {
  _id: string;
  userId: string;
  trainId: string;
  providerTransactionId: string;
  status: BookingStatus;
  quantity: number;
  tickets: BookingTicket[];
  totalPaid: Money | null;
  bookingReference: string | null;
  paymentSucceededAt: string | null;
  confirmedAt: string | null;
  refundNotice: { code: string; shownAt: string } | null;
  createdAt: string;
  updatedAt: string;
}

/** One row of the staff dashboard "top trains" ranking. */
export interface DashboardTopTrain {
  trainId: string;
  name: string | null;
  number: string | null;
  origin: string | null;
  destination: string | null;
  confirmedBookings: number;
  confirmedTickets: number;
}

/** Read-only staff dashboard summary from `GET /api/v1/admin/dashboard/summary`. */
export interface AdminDashboardSummary {
  generatedAt: string;
  trains: {
    total: number;
    totalCapacity: number;
    confirmedTickets: number;
    soldOut: number;
    seatUtilizationPercent: number;
  };
  bookings: {
    total: number;
    byStatus: Record<BookingStatus, number>;
    confirmedRevenue: {
      amountMinor: number;
      currency: "BDT";
    };
  };
  recent: {
    days: number;
    bookings: number;
    confirmedBookings: number;
  };
  topTrains: DashboardTopTrain[];
}