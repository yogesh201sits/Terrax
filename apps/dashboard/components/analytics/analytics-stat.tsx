import type { LucideIcon } from "lucide-react";

type AnalyticsStatProps = {
  label: string;
  value: string;
  icon: LucideIcon;
};

export function AnalyticsStat({
  label,
  value,
  icon: Icon,
}: AnalyticsStatProps) {
  return (
    <div className="relative pt-3">
      {/* Pin */}
      <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2">
        <div className="relative h-4 w-4 rounded-full border border-black/20 bg-zinc-800 shadow-[0_2px_4px_rgba(0,0,0,0.25)]">
          <div className="absolute left-[3px] top-[2px] h-1.5 w-1.5 rounded-full bg-white/25" />
        </div>
      </div>

      {/* Paper */}
      <div
        className="
          relative
          min-h-[132px]
          overflow-visible
          border
          border-border/80
          bg-[#fffdf7]
          px-5
          py-5
          shadow-[2px_4px_10px_rgba(0,0,0,0.07)]

          after:pointer-events-none
          after:absolute
          after:bottom-[-9px]
          after:left-0
          after:right-0
          after:h-4
          after:bg-[#fffdf7]
          after:content-['']
          after:[clip-path:polygon(
            0% 15%,
            7% 55%,
            14% 25%,
            21% 70%,
            29% 30%,
            36% 65%,
            43% 20%,
            50% 75%,
            57% 30%,
            64% 65%,
            71% 25%,
            78% 70%,
            86% 30%,
            93% 60%,
            100% 25%,
            100% 100%,
            0% 100%
          )]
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

        <div className="relative flex h-full flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {label}
            </span>

            <Icon className="h-4 w-4 text-muted-foreground" />
          </div>

          <div className="pt-7">
            <p className="text-2xl font-semibold tracking-tight">
              {value}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
