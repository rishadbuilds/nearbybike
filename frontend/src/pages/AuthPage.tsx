import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { GoogleLogin, GoogleOAuthProvider, type CredentialResponse } from "@react-oauth/google";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowLeft, Bike, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";
import { useAppDispatch } from "../app/hooks";
import { signIn, signInWithGoogle, signUp } from "../features/auth/authSlice";
import { authApi } from "../features/auth/authApi";
import { apiConfigurationError } from "../services/api/client";

const schema = z.object({
  name: z.string().max(100).optional(),
  email: z.string().email("Enter a valid email address").max(254),
  password: z.string().min(1, "Enter your password").max(128),
});
type AuthValues = z.infer<typeof schema>;

function AuthForm() {
  const [params] = useSearchParams();
  const registerMode = params.get("mode") === "register";
  const [visible, setVisible] = useState(false);
  const [serverError, setServerError] = useState("");
  const [googleBusy, setGoogleBusy] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [resendMessage, setResendMessage] = useState("");
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const formSchema = schema.superRefine((values, context) => {
    if (registerMode && (!values.name || values.name.trim().length < 2)) {
      context.addIssue({ code: "custom", path: ["name"], message: "Please enter your name" });
    }

    if (registerMode && values.password.length < 12) {
      context.addIssue({ code: "custom", path: ["password"], message: "Use at least 12 characters" });
    }
  });
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AuthValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const onSubmit = async (values: AuthValues) => {
    setServerError("");
    try {
      if (registerMode) {
        await dispatch(signUp({ name: values.name ?? "", email: values.email, password: values.password })).unwrap();
        setRegisteredEmail(values.email);
        return;
      }
      await dispatch(signIn({ email: values.email, password: values.password })).unwrap();
      navigate("/");
    } catch (error) {
      setServerError(error instanceof Error && error.message === apiConfigurationError
        ? "The API URL is not configured. Copy frontend/.env.example to frontend/.env and set VITE_API_BASE_URL."
        : "We couldn't complete that request. Check your details and try again.");
    }
  };

  const onGoogleSuccess = async (response: CredentialResponse) => {
    if (!response.credential) {
      setServerError("Google sign-in did not return a valid identity. Please try again.");
      return;
    }
    setGoogleBusy(true);
    setServerError("");
    try {
      await dispatch(signInWithGoogle(response.credential)).unwrap();
      navigate("/");
    } catch (error) {
      setServerError(error instanceof Error && error.message === apiConfigurationError
        ? "The API URL is not configured. Copy frontend/.env.example to frontend/.env and set VITE_API_BASE_URL."
        : "Google sign-in could not be completed. Please try again.");
    } finally {
      setGoogleBusy(false);
    }
  };

  const resendVerification = async () => {
    setResendMessage("");
    try {
      await authApi.resendVerification(registeredEmail);
      setResendMessage("If this account needs verification, a new link is on its way.");
    } catch {
      setResendMessage("We couldn't send a new link just now. Please try again.");
    }
  };

  return (
    <main className="min-h-screen bg-canvas">
      <header className="container-wide flex h-20 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-ink"><span className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-leaf"><Bike size={21} /></span>Nearby<span className="-ml-2 text-forest">Bike</span></Link>
        <Link to="/" className="flex items-center gap-2 text-sm font-semibold text-[#566359]"><ArrowLeft size={16} /> Back home</Link>
      </header>
      <section className="container-wide grid min-h-[calc(100vh-80px)] max-w-5xl items-center gap-12 py-10 md:grid-cols-2">
        <div className="hidden overflow-hidden rounded-[32px] bg-forest p-10 text-white md:block">
          <span className="eyebrow text-xs text-leaf">Move your way</span>
          <h1 className="mt-5 max-w-sm font-display text-4xl font-extrabold leading-tight">A little more freedom, just around the corner.</h1>
          <p className="mt-4 max-w-sm text-sm leading-6 text-white/75">Your next ride is closer than you think. Find it, book it, and go.</p>
          <div className="mt-12 flex items-center gap-3 rounded-2xl bg-white/10 p-4 text-sm"><ShieldCheck className="text-leaf" /><span>Every ride starts with trust.</span></div>
        </div>
        <div className="mx-auto w-full max-w-md">
          {registeredEmail ? (
            <section aria-live="polite">
              <span className="eyebrow text-xs font-bold text-forest">One quick check</span>
              <h1 className="mt-3 font-display text-3xl font-extrabold">Check your inbox</h1>
              <p className="mt-3 text-sm leading-6 text-[#738077]">We sent a verification link to <strong>{registeredEmail}</strong>. Verify your email before signing in.</p>
              <Button className="mt-6 w-full" onClick={() => void resendVerification()}>Resend verification email</Button>
              {resendMessage && <p role="status" className="mt-3 text-sm text-[#738077]">{resendMessage}</p>}
              <p className="mt-6 text-center text-sm text-[#738077]"><Link className="font-bold text-forest hover:underline" to="/login">Return to sign in</Link></p>
            </section>
          ) : (
            <>
              <span className="eyebrow text-xs font-bold text-forest">{registerMode ? "Join the ride" : "Welcome back"}</span>
              <h1 className="mt-3 font-display text-3xl font-extrabold">{registerMode ? "Create your account" : "Sign in to NearbyBike"}</h1>
              <p className="mt-2 text-sm text-[#738077]">{registerMode ? "One account. A whole city to explore." : "Your next ride is waiting for you."}</p>
              {import.meta.env.VITE_GOOGLE_CLIENT_ID
                ? <div className="mt-6 flex justify-center"><GoogleLogin onSuccess={onGoogleSuccess} onError={() => setServerError("Google sign-in was cancelled or failed. Please try again.")} /></div>
                : <p className="mt-6 rounded-xl border border-[#e5e9e3] px-4 py-3 text-center text-xs text-[#738077]">Google sign-in is available after configuring <code>VITE_GOOGLE_CLIENT_ID</code>.</p>}
              <div className="my-5 flex items-center gap-3 text-xs text-[#98a198]"><span className="h-px flex-1 bg-[#e5e9e3]" />or continue with email<span className="h-px flex-1 bg-[#e5e9e3]" /></div>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {registerMode && <label className="block text-sm font-semibold">Full name<Field autoComplete="name" placeholder="Your name" className="mt-2" {...register("name")} />{errors.name && <span className="mt-1 block text-xs text-red-600">{errors.name.message}</span>}</label>}
                <label className="block text-sm font-semibold">Email address<Field autoComplete="email" placeholder="you@example.com" className="mt-2" {...register("email")} />{errors.email && <span className="mt-1 block text-xs text-red-600">{errors.email.message}</span>}</label>
                <label className="block text-sm font-semibold">Password<div className="relative mt-2"><Field type={visible ? "text" : "password"} autoComplete={registerMode ? "new-password" : "current-password"} placeholder={registerMode ? "At least 12 characters" : "Your password"} className="pr-12" {...register("password")} /><button type="button" onClick={() => setVisible((value) => !value)} aria-label={visible ? "Hide password" : "Show password"} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#87938a]">{visible ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>{errors.password && <span className="mt-1 block text-xs text-red-600">{errors.password.message}</span>}</label>
                {!registerMode && <div className="text-right text-xs"><Link to="/forgot-password" className="font-bold text-forest hover:underline">Forgot password?</Link></div>}
                {serverError && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{serverError}</p>}
                <Button type="submit" className="w-full !py-3.5" disabled={isSubmitting || googleBusy}>{isSubmitting || googleBusy ? "Please wait…" : registerMode ? "Create account" : "Sign in"}</Button>
              </form>
              <p className="mt-6 text-center text-sm text-[#738077]">{registerMode ? "Already have an account?" : "New to NearbyBike?"} <Link className="font-bold text-forest hover:underline" to={registerMode ? "/login" : "/login?mode=register"}>{registerMode ? "Sign in" : "Create account"}</Link></p>
              <p className="mt-7 flex items-center justify-center gap-2 text-xs text-[#87938a]"><ShieldCheck size={14} /> Your information stays protected</p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default function AuthPage() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  return clientId ? <GoogleOAuthProvider clientId={clientId}><AuthForm /></GoogleOAuthProvider> : <AuthForm />;
}
