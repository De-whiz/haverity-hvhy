import {
  LayoutDashboard,
  Car,
  FileText,
  CalendarClock,
  Bell,
  QrCode,
  Wrench,
  CreditCard,
  Receipt,
  Settings,
  LifeBuoy,
  Users,
  Building2,
  ShieldCheck,
  BadgeCheck,
  Wallet,
  FileCog,
  BarChart3,
  ClipboardList,
  SlidersHorizontal,
  MessageSquare,
  UserCog,
  Bus,
} from "lucide-react";

export const PUBLIC_NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/pricing", label: "Pricing" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
];

export const USER_NAV = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/dashboard/vehicles", label: "My Vehicles", icon: Car },
  { to: "/dashboard/documents", label: "Documents", icon: FileText },
  { to: "/dashboard/expiry-calendar", label: "Expiry Calendar", icon: CalendarClock },
  { to: "/dashboard/notifications", label: "Notifications", icon: Bell, badge: "unread" },
  { to: "/dashboard/scan", label: "QR Scanner", icon: QrCode },
  { to: "/dashboard/maintenance", label: "Maintenance", icon: Wrench },
  { to: "/dashboard/subscription", label: "Subscription", icon: CreditCard },
  { to: "/dashboard/billing", label: "Billing History", icon: Receipt },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
  { to: "/dashboard/help", label: "Help & Support", icon: LifeBuoy },
];

export const CORPORATE_NAV = [
  { to: "/corporate/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/corporate/fleet", label: "Fleet Vehicles", icon: Bus },
  { to: "/corporate/documents", label: "Documents", icon: FileText },
  { to: "/corporate/expiry-calendar", label: "Expiry Calendar", icon: CalendarClock },
  { to: "/corporate/notifications", label: "Notifications", icon: Bell, badge: "unread" },
  { to: "/corporate/employees", label: "Employees", icon: Users },
  { to: "/corporate/subscription", label: "Subscription", icon: CreditCard },
  { to: "/corporate/billing", label: "Billing", icon: Receipt },
  { to: "/corporate/settings", label: "Settings", icon: Settings },
];

export const ADMIN_NAV = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/corporate-accounts", label: "Corporate Accounts", icon: Building2 },
  { to: "/admin/vehicles", label: "Vehicles", icon: Car },
  { to: "/admin/documents", label: "Documents", icon: FileText },
  { to: "/admin/verification", label: "Document Verification", icon: BadgeCheck },
  { to: "/admin/subscriptions", label: "Subscriptions", icon: ShieldCheck },
  { to: "/admin/payments", label: "Payments", icon: Wallet },
  { to: "/admin/notifications", label: "Notifications", icon: Bell },
  { to: "/admin/reminder-settings", label: "Reminder Settings", icon: SlidersHorizontal },
  { to: "/admin/document-rules", label: "Document Rules", icon: FileCog },
  { to: "/admin/maintenance-content", label: "Maintenance Content", icon: Wrench },
  { to: "/admin/reports", label: "Reports", icon: BarChart3 },
  { to: "/admin/settings", label: "Settings", icon: UserCog },
];

export const ROLE_META = {
  user: { label: "Individual", nav: USER_NAV, base: "/dashboard", icon: UserCog },
  corporate: { label: "Corporate", nav: CORPORATE_NAV, base: "/corporate", icon: Building2 },
  admin: { label: "Administrator", nav: ADMIN_NAV, base: "/admin", icon: ShieldCheck },
};

export const PUBLIC_FOOTER_LINKS = {
  product: [
    { to: "/services", label: "Services" },
    { to: "/how-it-works", label: "How It Works" },
    { to: "/pricing", label: "Pricing" },
    { to: "/dashboard/scan", label: "QR Scanner" },
  ],
  company: [
    { to: "/about", label: "About Us" },
    { to: "/contact", label: "Contact" },
    { to: "/faq", label: "FAQ" },
  ],
  account: [
    { to: "/login", label: "Login" },
    { to: "/register", label: "Create Account" },
    { to: "/forgot-password", label: "Forgot Password" },
  ],
};

export const ICONS = {
  ClipboardList,
  MessageSquare,
};
