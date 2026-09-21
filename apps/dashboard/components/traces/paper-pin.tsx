import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type PaperPinProps = {
  children: ReactNode;
  className?: string;
  rotate?: string;
};

export function PaperPin({
  children,
  className,
  rotate = "rotate-0",
}: PaperPinProps) {
  return (
    <div className={cn("relative pt-3", rotate, className)}>
      {/* Pin */}
      <div
        className="
          absolute
          left-1/2
          top-0
          z-20
          h-4
          w-4
          -translate-x-1/2
          -translate-y-1/2
          rounded-full
          border
          border-black/20
          bg-zinc-800
          shadow-[0_2px_3px_rgba(0,0,0,0.25)]
        "
      >
        <div className="absolute left-[3px] top-[2px] h-1.5 w-1.5 rounded-full bg-white/30" />
      </div>

      {/* Paper */}
      <div
        className="
          relative
          min-h-[120px]
          border
          border-zinc-200
          bg-[#fffdf7]
          px-5
          py-5
          shadow-[2px_4px_10px_rgba(0,0,0,0.08)]
          
          before:absolute
          before:inset-x-0
          before:bottom-[-1px]
          before:h-3
          before:bg-[#fffdf7]
          before:[clip-path:polygon(0_20%,6%_55%,12%_15%,18%_70%,25%_30%,31%_75%,38%_25%,45%_65%,52%_20%,59%_70%,66%_30%,73%_75%,80%_25%,87%_60%,94%_20%,100%_55%,100%_100%,0_100%)]
        "
      >
        {/* Paper texture */}
        <div
          className="
            pointer-events-none
            absolute
            inset-0
            opacity-[0.035]
            [background-image:radial-gradient(#000_0.7px,transparent_0.7px)]
            [background-size:5px_5px]
          "
        />

        <div className="relative z-10">
          {children}
        </div>
      </div>
    </div>
  );
}
