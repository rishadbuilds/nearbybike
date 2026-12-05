import type { ButtonHTMLAttributes } from "react";
import { cn } from "../../utils/cn";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "ghost" | "light";
  size?: "sm" | "md" | "lg";
};

const variants = {
  primary: "bg-forest text-white hover:bg-[#194632] shadow-sm",
  outline: "border border-[#dce4d9] text-ink hover:border-forest hover:text-forest",
  ghost: "text-ink hover:bg-black/5",
  light: "bg-white/15 text-white backdrop-blur hover:bg-white/25",
};

export function Button({ className, variant = "primary", size = "md", ...props }: Props) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        size === "sm" ? "px-4 py-2 text-sm" : size === "lg" ? "px-7 py-3.5 text-base" : "px-5 py-2.5 text-sm",
        className,
      )}
      {...props}
    />
  );
}
