export function dashboardPathForRole(role) {
  if (role === "admin") return "/admin";
  if (role === "corporate") return "/corporate/dashboard";
  return "/dashboard";
}

export function postAuthPath(user) {
  if (!user) return "/login";
  if (user.role === "admin") return "/admin";
  if (!user.onboardingComplete) return "/onboarding";
  return dashboardPathForRole(user.role);
}
