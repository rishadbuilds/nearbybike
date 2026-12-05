import type { InputHTMLAttributes } from "react";
import { cn } from "../../utils/cn";

export function Field({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded-xl border border-[#dfe5dc] bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-forest focus:ring-4 focus:ring-forest/10 placeholder:text-[#97a198]",
        className,
      )}
      {...props}
    />
  );
}
