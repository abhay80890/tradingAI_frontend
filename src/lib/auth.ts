export type FinPilotUser = {
  id: string;
  email: string;
  name: string;
  risk_preference?: string;
  created_at?: string;
};

export const AUTH_CHANGED_EVENT = "finpilot-auth-changed";

const TOKEN_KEY = "finpilot_token";
const USER_KEY = "finpilot_user";

export function getStoredAuth(): { token: string | null; user: FinPilotUser | null } {
  if (typeof window === "undefined") {
    return { token: null, user: null };
  }
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const rawUser = localStorage.getItem(USER_KEY);
    const user = rawUser ? (JSON.parse(rawUser) as FinPilotUser) : null;
    return { token, user };
  } catch {
    return { token: null, user: null };
  }
}

export function setStoredAuth(token: string, user: FinPilotUser): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
  } catch {
    // Ignore storage access restrictions
  }
}

export function clearStoredAuth(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
  } catch {
    // Ignore storage access restrictions
  }
}
