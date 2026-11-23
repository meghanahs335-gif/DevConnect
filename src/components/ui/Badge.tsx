import React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "cyber" | "purple" | "emerald" | "amber" | "outline";
  size?: "sm" | "md";
  dot?: boolean;
}

export function Badge({
  className,
  variant = "default",
  size = "sm",
  dot = false,
  children,
  ...props
}: BadgeProps) {
  const variantStyles = {
    default: "bg-navy-800 text-slate-300 border-slate-700/60",
    cyber: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30",
    purple: "bg-violet-500/10 text-violet-300 border-violet-500/30",
    emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    amber: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    outline: "bg-transparent text-slate-400 border-slate-700",
  };

  const sizeStyles = {
    sm: "text-[11px] px-2.5 py-0.5 font-medium",
    md: "text-xs px-3 py-1 font-medium",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border transition-colors",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full animate-pulse",
            variant === "cyber" && "bg-cyan-400",
            variant === "purple" && "bg-violet-400",
            variant === "emerald" && "bg-emerald-400",
            variant === "amber" && "bg-amber-400",
            variant === "default" && "bg-slate-400",
            variant === "outline" && "bg-slate-500"
          )}
        />
      )}
      {children}
    </span>
  );
}
