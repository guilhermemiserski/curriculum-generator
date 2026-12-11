export const SESSION_COOKIE_NAME = "session_id";
export const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 30;

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
}
