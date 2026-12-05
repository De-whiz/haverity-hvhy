import { useDataStore } from "@/store/dataStore";
import { mockNewUser } from "@/data/users";
import { delay } from "./api";

function sanitize(user) {
  if (!user) return null;
  const { password: _password, ...safe } = user;
  return safe;
}

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export const authService = {
  async login(email, password) {
    await delay(500);
    const user = useDataStore
      .getState()
      .users.find((item) => item.email.toLowerCase() === String(email).toLowerCase());
    if (!user || user.password !== password) {
      throw new Error("Invalid email address or password.");
    }
    if (user.status === "suspended") {
      throw new Error("This account has been suspended. Please contact support.");
    }
    return sanitize(user);
  },

  async register(payload) {
    await delay(650);
    const state = useDataStore.getState();
    const exists = state.users.some(
      (item) => item.email.toLowerCase() === String(payload.email).toLowerCase()
    );
    if (exists) {
      throw new Error("An account with this email address already exists.");
    }
    const user = {
      ...mockNewUser({
        id: makeId("u"),
        fullName: payload.fullName,
        email: payload.email,
        phone: payload.phone,
        accountType: payload.accountType,
      }),
      password: payload.password,
      ...(payload.accountType === "corporate"
        ? {
            companyName: payload.companyName,
            companyRegNumber: payload.companyRegNumber,
            businessEmail: payload.businessEmail,
            businessPhone: payload.businessPhone,
          }
        : {}),
    };
    state.addUser(user);
    state.addActivity({
      id: makeId("a"),
      userId: user.id,
      description: "Created a Haverity HVHY account",
      type: "account",
      createdAt: new Date().toISOString(),
    });
    return sanitize(user);
  },

  updateProfile(userId, patch) {
    useDataStore.getState().updateUser(userId, patch);
  },

  async requestPasswordReset(_email) {
    await delay(600);
    return {
      ok: true,
      message: "If an account exists for this email, we have sent a reset link.",
    };
  },

  async resetPassword(_email, _password) {
    await delay(600);
    return { ok: true };
  },

  logout() {
    return Promise.resolve({ ok: true });
  },
};
