import { apiClient } from "@/api/client";
import type { Booking, BookingTicket } from "@/types/api";

export interface CreateBookingInput {
  trainId: string;
  quantity: number;
  tickets: BookingTicket[];
}

/** Creates a PENDING_PAYMENT booking. The server owns amount/status/id fields. */
export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  const response = await apiClient.post<{ data: Booking }>("/booking", input);
  return response.data.data;
}

/** Starts SSLCommerz checkout for one of the caller's own bookings. */
export async function initPayment(
  bookingId: string,
): Promise<{ gatewayUrl: string }> {
  const response = await apiClient.post<{ data: { gatewayUrl: string } }>(
    "/payment/init",
    { bookingId },
  );
  return response.data.data;
}

/** The authenticated passenger's own bookings. */
export async function getMyBookings(): Promise<Booking[]> {
  const response = await apiClient.get<{ data: Booking[] }>(
    "/booking/my-bookings",
  );
  return response.data.data;
}

/** One of the caller's own bookings (404 for missing or another user's). */
export async function getBooking(id: string): Promise<Booking> {
  const response = await apiClient.get<{ data: Booking }>(`/booking/${id}`);
  return response.data.data;
}

/**
 * True when the backend reports that the SSLCommerz gateway is not configured.
 * The booking still exists as PENDING_PAYMENT; callers use this to show a
 * "payment unavailable" message instead of a hard failure.
 */
export function isPaymentNotConfigured(error: unknown): boolean {
  const code = (
    error as
      | { response?: { data?: { error?: { code?: string } } } }
      | null
      | undefined
  )?.response?.data?.error?.code;
  return code === "PAYMENT_NOT_CONFIGURED";
}