import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glowOnHover?: boolean;
  neonBorder?: boolean;
  gradientBorder?: boolean;
}

export function Card({
  className,
  glowOnHover = true,
  neonBorder = false,
  gradientBorder = false,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "relative rounded-2xl bg-navy-900/80 backdrop-blur-xl border border-navy-700/60 p-6 transition-all duration-300",
        glowOnHover &&
          "hover:border-violet-500/40 hover:shadow-[0_0_30px_-5px_rgba(139,92,246,0.15)] hover:translate-y-[-2px]",
        neonBorder && "border-cyan-500/30 shadow-glow-cyan/10",
        gradientBorder &&
          "before:absolute before:inset-0 before:p-[1px] before:rounded-2xl before:bg-gradient-to-r before:from-violet-500/40 before:via-cyan-500/20 before:to-purple-500/40 before:-z-10",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
