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