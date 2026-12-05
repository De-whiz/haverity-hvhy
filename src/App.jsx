import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { dashboardPathForRole, postAuthPath } from "@/utils/routes";
import { ScrollToTop } from "@/components/common/ScrollToTop";
import { ScrollControls } from "@/components/common/ScrollControls";

import { PublicLayout } from "@/components/layout/PublicLayout";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

import HomePage from "@/pages/public/HomePage";
import AboutPage from "@/pages/public/AboutPage";
import ServicesPage from "@/pages/public/ServicesPage";
import HowItWorksPage from "@/pages/public/HowItWorksPage";
import PricingPage from "@/pages/public/PricingPage";
import FaqPage from "@/pages/public/FaqPage";
import ContactPage from "@/pages/public/ContactPage";

import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage";
import OnboardingPage from "@/pages/auth/OnboardingPage";

import UserDashboardPage from "@/pages/dashboard/UserDashboardPage";
import UserVehiclesPage from "@/pages/dashboard/UserVehiclesPage";
import UserVehicleRegisterPage from "@/pages/dashboard/UserVehicleRegisterPage";
import UserVehicleDetailPage from "@/pages/dashboard/UserVehicleDetailPage";
import UserDocumentsPage from "@/pages/dashboard/UserDocumentsPage";
import UserDocumentDetailPage from "@/pages/dashboard/UserDocumentDetailPage";
import UserExpiryCalendarPage from "@/pages/dashboard/UserExpiryCalendarPage";
import UserNotificationsPage from "@/pages/dashboard/UserNotificationsPage";
import UserScanPage from "@/pages/dashboard/UserScanPage";
import UserMaintenancePage from "@/pages/dashboard/UserMaintenancePage";
import UserSubscriptionPage from "@/pages/dashboard/UserSubscriptionPage";
import UserBillingPage from "@/pages/dashboard/UserBillingPage";
import UserSettingsPage from "@/pages/dashboard/UserSettingsPage";
import UserHelpPage from "@/pages/dashboard/UserHelpPage";

import CorporateDashboardPage from "@/pages/corporate/CorporateDashboardPage";
import CorporateFleetPage from "@/pages/corporate/CorporateFleetPage";
import CorporateVehicleRegisterPage from "@/pages/corporate/CorporateVehicleRegisterPage";
import CorporateVehicleDetailPage from "@/pages/corporate/CorporateVehicleDetailPage";
import CorporateDocumentsPage from "@/pages/corporate/CorporateDocumentsPage";
import CorporateDocumentDetailPage from "@/pages/corporate/CorporateDocumentDetailPage";
import CorporateExpiryCalendarPage from "@/pages/corporate/CorporateExpiryCalendarPage";
import CorporateNotificationsPage from "@/pages/corporate/CorporateNotificationsPage";
import CorporateEmployeesPage from "@/pages/corporate/CorporateEmployeesPage";
import CorporateSubscriptionPage from "@/pages/corporate/CorporateSubscriptionPage";
import CorporateBillingPage from "@/pages/corporate/CorporateBillingPage";
import CorporateSettingsPage from "@/pages/corporate/CorporateSettingsPage";

import AdminDashboardPage from "@/pages/admin/AdminDashboardPage";
import AdminUsersPage from "@/pages/admin/AdminUsersPage";
import AdminCorporateAccountsPage from "@/pages/admin/AdminCorporateAccountsPage";
import AdminVehiclesPage from "@/pages/admin/AdminVehiclesPage";
import AdminDocumentsPage from "@/pages/admin/AdminDocumentsPage";
import AdminVerificationPage from "@/pages/admin/AdminVerificationPage";
import AdminSubscriptionsPage from "@/pages/admin/AdminSubscriptionsPage";
import AdminPaymentsPage from "@/pages/admin/AdminPaymentsPage";
import AdminNotificationsPage from "@/pages/admin/AdminNotificationsPage";
import AdminReminderSettingsPage from "@/pages/admin/AdminReminderSettingsPage";
import AdminDocumentRulesPage from "@/pages/admin/AdminDocumentRulesPage";
import AdminMaintenanceContentPage from "@/pages/admin/AdminMaintenanceContentPage";
import AdminReportsPage from "@/pages/admin/AdminReportsPage";
import AdminSettingsPage from "@/pages/admin/AdminSettingsPage";

import NotFoundPage from "@/pages/NotFoundPage";

function RequireAuth({ roles }) {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (user.role !== "admin" && !user.onboardingComplete) {
    return <Navigate to="/onboarding" replace />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={dashboardPathForRole(user.role)} replace />;
  }
  return <Outlet />;
}

function PublicOnly() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  if (isAuthenticated && user) {
    return <Navigate to={postAuthPath(user)} replace />;
  }
  return <Outlet />;
}

function OnboardingGate() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role === "admin") {
    return <Navigate to="/admin" replace />;
  }
  if (user.onboardingComplete) {
    return <Navigate to={dashboardPathForRole(user.role)} replace />;
  }
  return (
    <div className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-8">
      <Outlet />
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <ScrollControls />
      <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="how-it-works" element={<HowItWorksPage />} />
        <Route path="pricing" element={<PricingPage />} />
        <Route path="faq" element={<FaqPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route element={<PublicOnly />}>
        <Route element={<AuthLayout />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
          <Route path="reset-password" element={<ResetPasswordPage />} />
        </Route>
      </Route>

      <Route element={<OnboardingGate />}>
        <Route path="onboarding" element={<OnboardingPage />} />
      </Route>

      <Route element={<RequireAuth roles={["user"]} />}>
        <Route path="dashboard" element={<DashboardLayout variant="user" />}>
          <Route index element={<UserDashboardPage />} />
          <Route path="vehicles" element={<UserVehiclesPage />} />
          <Route path="vehicles/register" element={<UserVehicleRegisterPage />} />
          <Route path="vehicles/:id" element={<UserVehicleDetailPage />} />
          <Route path="documents" element={<UserDocumentsPage />} />
          <Route path="documents/:id" element={<UserDocumentDetailPage />} />
          <Route path="expiry-calendar" element={<UserExpiryCalendarPage />} />
          <Route path="notifications" element={<UserNotificationsPage />} />
          <Route path="scan" element={<UserScanPage />} />
          <Route path="maintenance" element={<UserMaintenancePage />} />
          <Route path="subscription" element={<UserSubscriptionPage />} />
          <Route path="billing" element={<UserBillingPage />} />
          <Route path="settings" element={<UserSettingsPage />} />
          <Route path="help" element={<UserHelpPage />} />
        </Route>
      </Route>

      <Route element={<RequireAuth roles={["corporate"]} />}>
        <Route path="corporate" element={<DashboardLayout variant="corporate" />}>
          <Route index element={<Navigate to="/corporate/dashboard" replace />} />
          <Route path="dashboard" element={<CorporateDashboardPage />} />
          <Route path="fleet" element={<CorporateFleetPage />} />
          <Route path="fleet/register" element={<CorporateVehicleRegisterPage />} />
          <Route path="fleet/:id" element={<CorporateVehicleDetailPage />} />
          <Route path="documents" element={<CorporateDocumentsPage />} />
          <Route path="documents/:id" element={<CorporateDocumentDetailPage />} />
          <Route path="expiry-calendar" element={<CorporateExpiryCalendarPage />} />
          <Route path="notifications" element={<CorporateNotificationsPage />} />
          <Route path="employees" element={<CorporateEmployeesPage />} />
          <Route path="subscription" element={<CorporateSubscriptionPage />} />
          <Route path="billing" element={<CorporateBillingPage />} />
          <Route path="settings" element={<CorporateSettingsPage />} />
        </Route>
      </Route>

      <Route element={<RequireAuth roles={["admin"]} />}>
        <Route path="admin" element={<DashboardLayout variant="admin" />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="corporate-accounts" element={<AdminCorporateAccountsPage />} />
          <Route path="vehicles" element={<AdminVehiclesPage />} />
          <Route path="documents" element={<AdminDocumentsPage />} />
          <Route path="verification" element={<AdminVerificationPage />} />
          <Route path="subscriptions" element={<AdminSubscriptionsPage />} />
          <Route path="payments" element={<AdminPaymentsPage />} />
          <Route path="notifications" element={<AdminNotificationsPage />} />
          <Route path="reminder-settings" element={<AdminReminderSettingsPage />} />
          <Route path="document-rules" element={<AdminDocumentRulesPage />} />
          <Route path="maintenance-content" element={<AdminMaintenanceContentPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
      </Route>
    </Routes>
    </>
  );
}
