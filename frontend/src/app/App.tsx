import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "./hooks";
import { bootstrapAuth } from "../features/auth/authSlice";

const HomePage = lazy(() => import("../pages/HomePage"));
const AuthPage = lazy(() => import("../pages/AuthPage"));
const AuthActionPage = lazy(() => import("../pages/AuthActionPage"));
const ProfilePage = lazy(() => import("../pages/ProfilePage"));

function ProtectedProfile() {
  const { status } = useAppSelector((state) => state.auth);
  if (status === "loading") return <main className="container-wide py-16"><div className="h-72 animate-pulse rounded-3xl bg-[#e8ece5]" aria-label="Loading account" /></main>;
  return status === "authenticated" ? <ProfilePage /> : <Navigate to="/login" replace />;
}

export default function App() {
  const dispatch = useAppDispatch();
  useEffect(() => { void dispatch(bootstrapAuth()); }, [dispatch]);

  return (
    <Suspense fallback={<main className="container-wide py-16"><div className="h-72 animate-pulse rounded-3xl bg-[#e8ece5]" aria-label="Loading page" /></main>}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/forgot-password" element={<AuthActionPage />} />
        <Route path="/reset-password" element={<AuthActionPage />} />
        <Route path="/verify-email" element={<AuthActionPage />} />
        <Route path="/profile" element={<ProtectedProfile />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Suspense>
  );
}
