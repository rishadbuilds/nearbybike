import { useEffect } from "react";
import { Link } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ArrowLeft, Bike, ShieldCheck } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";
import { authApi } from "../features/auth/authApi";
import type { AuthUser } from "../features/auth/types";

const optionalText = z.string().trim().max(250).transform((value) => value || null);
const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(100),
  phoneNumber: z.union([z.literal(""), z.string().regex(/^\+[1-9]\d{7,14}$/, "Use an international phone number, e.g. +14155552671")]).transform((value) => value || null),
  profilePictureUrl: z.union([z.literal(""), z.string().url("Enter a valid image URL").max(2048)]).transform((value) => value || null),
  address: optionalText,
  city: z.string().trim().max(100).transform((value) => value || null),
  state: z.string().trim().max(100).transform((value) => value || null),
  country: z.string().trim().max(100).transform((value) => value || null),
});
type ProfileValues = z.input<typeof profileSchema>;

const fieldClass = "mt-2";

function statusLabel(status: string) {
  return status.replaceAll("_", " ").toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase());
}

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const profile = useQuery({ queryKey: ["profile"], queryFn: authApi.getProfile });
  const saveProfile = useMutation({
    mutationFn: (values: z.output<typeof profileSchema>) => authApi.updateProfile(values),
    onSuccess: (user) => {
      queryClient.setQueryData<AuthUser>(["profile"], user);
      toast.success("Profile updated");
    },
    onError: () => toast.error("We couldn't save your changes. Please try again."),
  });
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProfileValues, unknown, z.output<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "", phoneNumber: "", profilePictureUrl: "", address: "", city: "", state: "", country: "" },
  });

  useEffect(() => {
    if (!profile.data) return;
    reset({
      name: profile.data.name,
      phoneNumber: profile.data.phoneNumber ?? "",
      profilePictureUrl: profile.data.profilePictureUrl ?? "",
      address: profile.data.address ?? "",
      city: profile.data.city ?? "",
      state: profile.data.state ?? "",
      country: profile.data.country ?? "",
    });
  }, [profile.data, reset]);

  if (profile.isLoading) return <main className="container-wide py-16"><div className="h-72 animate-pulse rounded-3xl bg-[#e8ece5]" aria-label="Loading profile" /></main>;
  if (profile.isError || !profile.data) return <main className="container-wide py-16"><p role="alert">We couldn't load your profile. <button className="font-bold text-forest underline" onClick={() => void profile.refetch()}>Try again</button></p></main>;

  return (
    <main className="min-h-screen bg-canvas py-8 sm:py-12">
      <div className="container-wide max-w-3xl">
        <header className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-ink"><span className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-leaf"><Bike size={21} /></span>Nearby<span className="-ml-2 text-forest">Bike</span></Link>
          <Link to="/" className="flex items-center gap-2 text-sm font-semibold text-[#566359]"><ArrowLeft size={16} /> Back home</Link>
        </header>
        <section className="surface mt-8 rounded-[28px] border border-[#e5e9e3] bg-white p-6 shadow-soft sm:mt-12 sm:p-10">
          <span className="eyebrow text-xs font-bold text-forest">Your account</span>
          <h1 className="mt-3 font-display text-3xl font-extrabold">Profile details</h1>
          <p className="mt-2 text-sm text-[#738077]">Keep your information up to date. Verification statuses are managed separately.</p>
          <div className="mt-6 grid gap-3 rounded-2xl bg-[#f4f7f1] p-4 text-sm sm:grid-cols-3">
            <p><span className="block text-xs text-[#77847a]">Account</span><strong>{statusLabel(profile.data.accountStatus)}</strong></p>
            <p><span className="block text-xs text-[#77847a]">Phone verification</span><strong>{statusLabel(profile.data.phoneVerificationStatus)}</strong></p>
            <p><span className="block text-xs text-[#77847a]">Identity verification</span><strong>{statusLabel(profile.data.kycVerificationStatus)}</strong></p>
            <p className="flex items-center gap-1.5 text-xs text-[#77847a]"><ShieldCheck size={14} /> Email {profile.data.emailVerified ? "verified" : "not verified"}</p>
            <p className="text-xs text-[#77847a] sm:col-span-2">Joined {new Date(profile.data.createdAt).toLocaleDateString()}</p>
          </div>
          <form onSubmit={handleSubmit((values) => saveProfile.mutate(values))} className="mt-7 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">Full name<Field autoComplete="name" className={fieldClass} {...register("name")} />{errors.name && <span className="mt-1 block text-xs text-red-600">{errors.name.message}</span>}</label>
            <label className="text-sm font-semibold">Email address<Field value={profile.data.email} disabled className={`${fieldClass} opacity-70`} /></label>
            <label className="text-sm font-semibold">Phone number<Field type="tel" autoComplete="tel" placeholder="+14155552671" className={fieldClass} {...register("phoneNumber")} />{errors.phoneNumber && <span className="mt-1 block text-xs text-red-600">{errors.phoneNumber.message}</span>}</label>
            <label className="text-sm font-semibold">Profile picture URL<Field type="url" className={fieldClass} {...register("profilePictureUrl")} />{errors.profilePictureUrl && <span className="mt-1 block text-xs text-red-600">{errors.profilePictureUrl.message}</span>}</label>
            <label className="text-sm font-semibold sm:col-span-2">Address<Field autoComplete="street-address" className={fieldClass} {...register("address")} /></label>
            <label className="text-sm font-semibold">City<Field autoComplete="address-level2" className={fieldClass} {...register("city")} /></label>
            <label className="text-sm font-semibold">State / province<Field autoComplete="address-level1" className={fieldClass} {...register("state")} /></label>
            <label className="text-sm font-semibold sm:col-span-2">Country<Field autoComplete="country-name" className={fieldClass} {...register("country")} /></label>
            {saveProfile.isError && <p role="alert" className="text-sm text-red-700 sm:col-span-2">We couldn't save your changes. Please try again.</p>}
            <div className="sm:col-span-2"><Button disabled={saveProfile.isPending}>{saveProfile.isPending ? "Saving…" : "Save changes"}</Button></div>
          </form>
        </section>
      </div>
    </main>
  );
}
