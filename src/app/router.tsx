import { createBrowserRouter } from "react-router-dom";

import { RequireRole } from "@/components/auth/RequireRole";
import { Layout } from "@/components/layout/Layout";
import { AdminOverviewPage } from "@/pages/dashboard/admin/AdminOverviewPage";
import { DashboardHome } from "@/pages/dashboard/DashboardHome";
import { DashboardLayout } from "@/pages/dashboard/DashboardLayout";
import { DashboardPlaceholderPage } from "@/pages/dashboard/DashboardPlaceholderPage";
import { TrainListPage } from "@/pages/dashboard/TrainListPage";
import { TrainCreatePage } from "@/pages/dashboard/TrainCreatePage";
import { OperatorOverviewPage } from "@/pages/dashboard/operator/OperatorOverviewPage";
import { PassengerOverviewPage } from "@/pages/dashboard/passenger/PassengerOverviewPage";
import { BookingHistoryPage } from "@/pages/dashboard/passenger/BookingHistoryPage";
import { BookingDetailsPage } from "@/pages/dashboard/passenger/BookingDetailsPage";
import { HomePage } from "@/pages/HomePage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { SignInPage } from "@/pages/SignInPage";
import { SignUpPage } from "@/pages/SignUpPage";
import { BookingPage } from "@/pages/BookingPage";
import { PaymentCancelPage } from "@/pages/PaymentCancelPage";
import { PaymentFailurePage } from "@/pages/PaymentFailurePage";
import { PaymentReviewPage } from "@/pages/PaymentReviewPage";
import { PaymentSuccessPage } from "@/pages/PaymentSuccessPage";
import { SearchResultsPage } from "@/pages/SearchResultsPage";
import { USER_ROLES } from "@/types/api";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "sign-in", element: <SignInPage /> },
      { path: "sign-up", element: <SignUpPage /> },
      { path: "search", element: <SearchResultsPage /> },
      {
        path: "booking",
        element: (
          <RequireRole allow={["PASSENGER"]}>
            <BookingPage />
          </RequireRole>
        ),
      },
      { path: "payment/success", element: <PaymentSuccessPage /> },
      { path: "payment/failure", element: <PaymentFailurePage /> },
      { path: "payment/cancel", element: <PaymentCancelPage /> },
      { path: "payment/:bookingId", element: <PaymentReviewPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
  {
    path: "/dashboard",
    element: (
      <RequireRole allow={USER_ROLES}>
        <DashboardLayout />
      </RequireRole>
    ),
    children: [
      { index: true, element: <DashboardHome /> },
      {
        path: "admin",
        element: (
          <RequireRole allow={["ADMIN"]}>
            <AdminOverviewPage />
          </RequireRole>
        ),
      },
      {
        path: "operator",
        element: (
          <RequireRole allow={["OPERATOR"]}>
            <OperatorOverviewPage />
          </RequireRole>
        ),
      },
      {
        path: "passenger",
        element: (
          <RequireRole allow={["PASSENGER"]}>
            <PassengerOverviewPage />
          </RequireRole>
        ),
      },
      {
        path: "passenger/bookings",
        element: (
          <RequireRole allow={["PASSENGER"]}>
            <BookingHistoryPage />
          </RequireRole>
        ),
      },
      {
        path: "passenger/bookings/:bookingId",
        element: (
          <RequireRole allow={["PASSENGER"]}>
            <BookingDetailsPage />
          </RequireRole>
        ),
      },
      {
        path: "bookings",
        element: (
          <RequireRole allow={["OPERATOR", "ADMIN"]}>
            <DashboardPlaceholderPage
              kicker="Operations"
              title="Bookings"
              description="Review and manage passenger bookings across the network."
            />
          </RequireRole>
        ),
      },
      {
        path: "trains",
        element: (
          <RequireRole allow={["OPERATOR", "ADMIN"]}>
            <TrainListPage />
          </RequireRole>
        ),
      },
      {
        path: "trains/new",
        element: (
          <RequireRole allow={["OPERATOR", "ADMIN"]}>
            <TrainCreatePage />
          </RequireRole>
        ),
      },
      {
        path: "users",
        element: (
          <RequireRole allow={["ADMIN"]}>
            <DashboardPlaceholderPage
              kicker="Administration"
              title="Users & roles"
              description="Review accounts and manage access across the platform."
            />
          </RequireRole>
        ),
      },
      // Unknown dashboard URLs stay inside the dashboard (redirect to the
      // role-appropriate overview), never the public NotFound page.
      { path: "*", element: <DashboardHome /> },
    ],
  },
]);
