import { apiClient, refreshAuthSession, setAccessToken } from "../../services/api/client";
import type { AuthSession, AuthUser } from "./types";

function acceptAuth(data: AuthSession) {
  setAccessToken(data.accessToken);
  return data;
}

export const authApi = {
  async refresh() {
    const session = await refreshAuthSession();
    if (!session) throw new Error("No active refresh session");
    return acceptAuth(session);
  },
  async login(credentials: { email: string; password: string }) {
    const { data } = await apiClient.post<AuthSession>("/auth/login", credentials);
    return acceptAuth(data);
  },
  async register(details: { name: string; email: string; password: string }) {
    const { data } = await apiClient.post<{ user: AuthUser }>("/auth/register", details);
    return data;
  },
  async googleLogin(idToken: string) {
    const { data } = await apiClient.post<AuthSession>("/auth/google", { idToken });
    return acceptAuth(data);
  },
  async forgotPassword(email: string) {
    return apiClient.post("/auth/forgot-password", { email });
  },
  async resetPassword(token: string, password: string) {
    return apiClient.post("/auth/reset-password", { token, password });
  },
  async verifyEmail(token: string) {
    return apiClient.post("/auth/verify-email", { token });
  },
  async resendVerification(email: string) {
    return apiClient.post("/auth/resend-verification", { email });
  },
  async getProfile() {
    const { data } = await apiClient.get<{ user: AuthUser }>("/users/me");
    return data.user;
  },
  async updateProfile(profile: Partial<Pick<AuthUser, "name" | "phoneNumber" | "profilePictureUrl" | "address" | "city" | "state" | "country">>) {
    const { data } = await apiClient.patch<{ user: AuthUser }>("/users/me", profile);
    return data.user;
  },
  async logout() {
    try {
      await apiClient.post("/auth/logout");
    } finally {
      setAccessToken(null);
    }
  },
};
