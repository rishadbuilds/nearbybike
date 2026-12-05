import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { AuthUser } from "./types";
import { authApi } from "./authApi";
import { setAccessToken } from "../../services/api/client";

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  status: "loading" | "authenticated" | "anonymous";
}

const initialState: AuthState = { user: null, accessToken: null, status: "loading" };

export const bootstrapAuth = createAsyncThunk("auth/bootstrap", async () => authApi.refresh());
export const signIn = createAsyncThunk("auth/signIn", async (credentials: { email: string; password: string }) => authApi.login(credentials));
export const signUp = createAsyncThunk("auth/signUp", async (details: { name: string; email: string; password: string }) => authApi.register(details));
export const signInWithGoogle = createAsyncThunk("auth/google", async (idToken: string) => authApi.googleLogin(idToken));
export const signOut = createAsyncThunk("auth/signOut", async () => authApi.logout());

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapAuth.fulfilled, (state, { payload }) => {
        state.user = payload.user; state.accessToken = payload.accessToken; state.status = "authenticated";
      })
      .addCase(bootstrapAuth.rejected, (state) => {
        state.user = null; state.accessToken = null; state.status = "anonymous"; setAccessToken(null);
      })
      .addCase(signIn.fulfilled, (state, { payload }) => {
        state.user = payload.user; state.accessToken = payload.accessToken; state.status = "authenticated";
      })
      .addCase(signUp.fulfilled, (state) => {
        state.user = null; state.accessToken = null; state.status = "anonymous";
      })
      .addCase(signInWithGoogle.fulfilled, (state, { payload }) => {
        state.user = payload.user; state.accessToken = payload.accessToken; state.status = "authenticated";
      })
      .addCase(signOut.fulfilled, (state) => {
        state.user = null; state.accessToken = null; state.status = "anonymous";
      })
      .addCase(signOut.rejected, (state) => {
        state.user = null; state.accessToken = null; state.status = "anonymous";
      });
  },
});

export default authSlice.reducer;
