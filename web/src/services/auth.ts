import { api, setAuthTokens } from "@/lib/axios";
import type { AuthResponse, AuthTokens, AuthUser } from "@/types/auth";

export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/register", payload);
  setAuthTokens(data.tokens);
  return data;
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/login", payload);
  setAuthTokens(data.tokens);
  return data;
}

export async function logout(refreshToken: string | null): Promise<void> {
  try {
    if (refreshToken) {
      await api.post("/auth/logout", { refreshToken });
    }
  } finally {
    setAuthTokens(null);
  }
}

export async function fetchMe(): Promise<AuthUser> {
  const { data } = await api.get<{ user: AuthUser }>("/auth/me");
  return data.user;
}

export function persistTokens(tokens: AuthTokens | null) {
  setAuthTokens(tokens);
}
