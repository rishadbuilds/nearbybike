import type { HTMLAttributes } from "react";
import { cn } from "../../utils/cn";

export function Tag({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("inline-flex items-center rounded-full bg-[#eef3e9] px-3 py-1 text-xs font-semibold text-forest", className)} {...props} />;
}
