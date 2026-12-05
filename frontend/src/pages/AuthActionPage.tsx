import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowLeft, Bike, CheckCircle2, ShieldCheck } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";
import { authApi } from "../features/auth/authApi";

function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-canvas">
      <header className="container-wide flex h-20 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-ink"><span className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-leaf"><Bike size={21} /></span>Nearby<span className="-ml-2 text-forest">Bike</span></Link>
        <Link to="/login" className="flex items-center gap-2 text-sm font-semibold text-[#566359]"><ArrowLeft size={16} /> Back to sign in</Link>
      </header>
      <section className="container-wide flex min-h-[calc(100vh-80px)] max-w-lg items-center py-10">
        <div className="surface w-full rounded-[28px] border border-[#e5e9e3] bg-white p-7 shadow-soft sm:p-10">{children}</div>
      </section>
    </main>
  );
}

function ForgotPasswordForm() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const schema = z.object({ email: z.string().email("Enter a valid email address").max(254) });
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const onSubmit = async ({ email }: z.infer<typeof schema>) => {
    setError("");
    try {
      await authApi.forgotPassword(email);
      setSubmitted(true);
    } catch {
      setError("We couldn't process your request right now. Please try again.");
    }
  };

  return (
    <AuthShell>
      <span className="eyebrow text-xs font-bold text-forest">Account recovery</span>
      <h1 className="mt-3 font-display text-3xl font-extrabold">Forgot your password?</h1>
      {submitted ? (
        <p role="status" className="mt-4 text-sm leading-6 text-[#738077]">If an account exists for that email, reset instructions will arrive shortly.</p>
      ) : (
        <>
          <p className="mt-2 text-sm leading-6 text-[#738077]">Enter the email address on your account and we’ll send a reset link if it’s registered.</p>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
            <label className="block text-sm font-semibold">Email address<Field autoComplete="email" placeholder="you@example.com" className="mt-2" {...register("email")} />{errors.email && <span className="mt-1 block text-xs text-red-600">{errors.email.message}</span>}</label>
            {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
            <Button className="w-full" disabled={isSubmitting}>{isSubmitting ? "Sending…" : "Send reset link"}</Button>
          </form>
        </>
      )}
      <p className="mt-6 text-center text-sm text-[#738077]"><Link to="/login" className="font-bold text-forest hover:underline">Return to sign in</Link></p>
    </AuthShell>
  );
}

function ResetPasswordForm() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const schema = z.object({
    password: z.string().min(12, "Use at least 12 characters").max(128),
    confirmation: z.string(),
  }).refine((value) => value.password === value.confirmation, {
    path: ["confirmation"],
    message: "Passwords do not match",
  });
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirmation: "" },
  });

  const onSubmit = async ({ password }: z.infer<typeof schema>) => {
    setError("");
    try {
      await authApi.resetPassword(token, password);
      setDone(true);
    } catch {
      setError("This reset link is invalid or expired. Request a new one to continue.");
    }
  };

  return (
    <AuthShell>
      <span className="eyebrow text-xs font-bold text-forest">Account recovery</span>
      <h1 className="mt-3 font-display text-3xl font-extrabold">Set a new password</h1>
      {done ? (
        <p role="status" className="mt-4 text-sm leading-6 text-[#738077]">Your password has been updated. You can now sign in.</p>
      ) : !token ? (
        <p role="alert" className="mt-4 text-sm text-red-700">This reset link is missing its token. Request another link to continue.</p>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
          <label className="block text-sm font-semibold">New password<Field type="password" autoComplete="new-password" placeholder="At least 12 characters" className="mt-2" {...register("password")} />{errors.password && <span className="mt-1 block text-xs text-red-600">{errors.password.message}</span>}</label>
          <label className="block text-sm font-semibold">Confirm password<Field type="password" autoComplete="new-password" className="mt-2" {...register("confirmation")} />{errors.confirmation && <span className="mt-1 block text-xs text-red-600">{errors.confirmation.message}</span>}</label>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          <Button className="w-full" disabled={isSubmitting}>{isSubmitting ? "Updating…" : "Update password"}</Button>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-[#738077]"><Link to="/login" className="font-bold text-forest hover:underline">Return to sign in</Link></p>
    </AuthShell>
  );
}

function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const handled = useRef(false);
  const [status, setStatus] = useState<"loading" | "success" | "error">(token ? "loading" : "error");
  const [email, setEmail] = useState("");
  const [resendMessage, setResendMessage] = useState("");

  useEffect(() => {
    if (!token || handled.current) return;
    handled.current = true;
    void authApi.verifyEmail(token).then(
      () => setStatus("success"),
      () => setStatus("error"),
    );
  }, [token]);

  const resend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setResendMessage("");
    try {
      await authApi.resendVerification(email);
      setResendMessage("If the account needs verification, a new link is on its way.");
    } catch {
      setResendMessage("We couldn't send a link just now. Please try again.");
    }
  };

  return (
    <AuthShell>
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#eef4e9] text-forest">{status === "success" ? <CheckCircle2 /> : <ShieldCheck />}</span>
      <h1 className="mt-5 font-display text-3xl font-extrabold">{status === "success" ? "Email verified" : status === "loading" ? "Verifying your email…" : "Verification link expired"}</h1>
      {status === "success" ? (
        <p className="mt-3 text-sm leading-6 text-[#738077]">Your email is verified. Sign in to continue to NearbyBike.</p>
      ) : status === "error" ? (
        <>
          <p className="mt-3 text-sm leading-6 text-[#738077]">Request another verification email and we’ll send a fresh link if your account needs one.</p>
          <form onSubmit={(event) => void resend(event)} className="mt-6 space-y-3">
            <label className="block text-sm font-semibold">Email address<Field type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="mt-2" /></label>
            <Button className="w-full">Resend verification link</Button>
          </form>
          {resendMessage && <p role="status" className="mt-3 text-sm text-[#738077]">{resendMessage}</p>}
        </>
      ) : <p className="mt-3 text-sm text-[#738077]">Please wait while we confirm your email address.</p>}
      <p className="mt-6 text-center text-sm text-[#738077]"><Link to="/login" className="font-bold text-forest hover:underline">Continue to sign in</Link></p>
    </AuthShell>
  );
}

export default function AuthActionPage() {
  const { pathname } = useLocation();
  if (pathname === "/forgot-password") return <ForgotPasswordForm />;
  if (pathname === "/reset-password") return <ResetPasswordForm />;
  return <VerifyEmailPage />;
}
