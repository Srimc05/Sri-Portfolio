import Image from "next/image";
import type { Cover } from "@/content/work";
import { cn } from "@/lib/utils";

/**
 * Renders a case-study cover: a real image, or a generated mock interface tinted with the
 * project's accent (used until real screenshots are supplied). Fills its parent.
 */
export function CoverArt({ cover, accent, className, priority }: { cover: Cover; accent: string; className?: string; priority?: boolean }) {
  if (cover.type === "image") {
    return (
      <div className={cn("relative size-full", className)}>
        <Image src={cover.src} alt={cover.alt} fill priority={priority} sizes="(min-width: 1280px) 60vw, 100vw" className="object-cover" style={{ objectPosition: cover.position ?? "center" }} />
      </div>
    );
  }
  const Mock = { dashboard: DashboardMock, mobile: MobileMock, landing: LandingMock, legacy: LegacyMock }[cover.variant];
  return (
    <div
      aria-hidden
      className={cn("relative size-full overflow-hidden", className)}
      style={{
        background:
          cover.variant === "legacy"
            ? "linear-gradient(180deg,#e7e7ea,#d9d9de)"
            : `radial-gradient(120% 90% at 85% 0%, ${accent}33, transparent 60%), radial-gradient(90% 80% at 0% 100%, ${accent}22, transparent 55%), #f6f6f9`,
      }}
    >
      <Mock accent={accent} />
    </div>
  );
}

/* ---------------- mocks (percent-based so they scale with any cover size) ---------------- */

function Window({ children, className, dark }: { children: React.ReactNode; className?: string; dark?: boolean }) {
  return (
    <div
      className={cn(
        "absolute overflow-hidden rounded-[10px] shadow-[0_30px_60px_-24px_rgb(15_23_42_/_0.45)] ring-1",
        dark ? "bg-[#101018] ring-white/10" : "bg-white ring-black/5",
        className,
      )}
    >
      {children}
    </div>
  );
}

function DashboardMock({ accent }: { accent: string }) {
  const gid = `dash-${accent.replace(/[^a-z0-9]/gi, "")}`;
  return (
    <Window dark className="inset-x-[7%] top-[10%] bottom-[-6%] flex">
      <div className="flex w-[18%] flex-col gap-[6%] border-r border-white/5 p-[3%]">
        <i className="h-[5%] w-1/2 rounded-full" style={{ background: accent }} />
        {[0, 1, 2, 3, 4].map((i) => (
          <i key={i} className={cn("h-[3.5%] rounded-full", i === 0 ? "w-4/5 bg-white/50" : "w-3/5 bg-white/15")} />
        ))}
      </div>
      <div className="flex flex-1 flex-col gap-[4%] p-[3.5%]">
        <div className="flex gap-[3%]">
          {["Runway", "Balance", "Burn"].map((l, i) => (
            <div key={l} className="flex-1 rounded-[6px] bg-white/[0.04] p-[3%] ring-1 ring-white/5">
              <p className="text-[clamp(6px,0.7vw,10px)] text-white/40">{l}</p>
              <p className="mt-[4%] text-[clamp(9px,1.25vw,18px)] font-semibold text-white">{["14 mo", "$482k", "$34k"][i]}</p>
            </div>
          ))}
        </div>
        <div className="relative flex-1 rounded-[6px] bg-white/[0.03] ring-1 ring-white/5">
          <svg viewBox="0 0 300 100" preserveAspectRatio="none" className="absolute inset-[6%] size-[88%]">
            <defs>
              <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={accent} stopOpacity="0.5" />
                <stop offset="1" stopColor={accent} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0 80 C30 70 50 76 80 60 S130 40 160 46 S220 20 250 26 300 10 300 10 V100 H0Z" fill={`url(#${gid})`} />
            <path d="M0 80 C30 70 50 76 80 60 S130 40 160 46 S220 20 250 26 300 10 300 10" fill="none" stroke={accent} strokeWidth="2.5" />
            <path d="M0 88 C40 84 80 86 120 78 S200 70 300 64" fill="none" stroke="white" strokeOpacity="0.2" strokeWidth="1.5" strokeDasharray="4 4" />
          </svg>
        </div>
      </div>
    </Window>
  );
}

function MobileMock({ accent }: { accent: string }) {
  const Phone = ({ className, step }: { className: string; step: number }) => (
    <div className={cn("absolute aspect-[9/19] rounded-[14%/7%] bg-[#0f0f14] p-[2.5%] shadow-[0_30px_60px_-20px_rgb(15_23_42_/_0.5)]", className)}>
      <div className="flex size-full flex-col gap-[4%] overflow-hidden rounded-[12%/6%] bg-white p-[8%]">
        <i className="mx-auto h-[3%] w-1/3 rounded-full bg-neutral-900" />
        <i className="mt-[6%] h-[4%] w-2/3 rounded-full bg-neutral-800" />
        {step === 0 ? (
          <>
            <div className="aspect-square rounded-[10%]" style={{ background: `linear-gradient(135deg, ${accent}55, ${accent}11)` }} />
            <i className="h-[3%] w-4/5 rounded-full bg-neutral-200" />
            <i className="h-[3%] w-1/2 rounded-full bg-neutral-200" />
          </>
        ) : (
          [0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-[6%] rounded-[8px] border border-neutral-100 p-[6%]">
              <i className="aspect-square w-[22%] rounded-[6px] bg-neutral-100" />
              <span className="flex flex-1 flex-col gap-[10%]">
                <i className="h-[5px] w-4/5 rounded-full bg-neutral-200" />
                <i className="h-[5px] w-1/2 rounded-full bg-neutral-100" />
              </span>
            </div>
          ))
        )}
        <i className="mt-auto h-[7%] w-full rounded-full" style={{ background: accent }} />
      </div>
    </div>
  );
  return (
    <>
      <Phone className="top-[12%] left-[22%] h-[100%] -rotate-[8deg]" step={0} />
      <Phone className="top-[4%] right-[20%] h-[100%] rotate-[6deg]" step={1} />
    </>
  );
}

function LandingMock({ accent }: { accent: string }) {
  return (
    <Window className="inset-x-[9%] top-[10%] bottom-[-6%]">
      <div className="flex items-center gap-[1.5%] border-b border-neutral-100 px-[3%] py-[2%]">
        <i className="size-[1.6%] min-h-1.5 min-w-1.5 rounded-full bg-[#ff5f57]" />
        <i className="size-[1.6%] min-h-1.5 min-w-1.5 rounded-full bg-[#febc2e]" />
        <i className="size-[1.6%] min-h-1.5 min-w-1.5 rounded-full bg-[#28c840]" />
      </div>
      <div className="flex flex-col items-center gap-[3%] px-[10%] pt-[6%]">
        <i className="h-[clamp(4px,0.6vw,8px)] w-[16%] rounded-full" style={{ background: `${accent}55` }} />
        <i className="h-[clamp(8px,1.6vw,22px)] w-[78%] rounded-full bg-neutral-900" />
        <i className="h-[clamp(8px,1.6vw,22px)] w-[56%] rounded-full" style={{ background: accent }} />
        <i className="mt-[1%] h-[clamp(3px,0.5vw,7px)] w-[60%] rounded-full bg-neutral-200" />
        <div className="mt-[2%] flex gap-[4%]">
          <i className="h-[clamp(10px,1.8vw,26px)] w-[clamp(40px,8vw,110px)] rounded-full" style={{ background: accent }} />
          <i className="h-[clamp(10px,1.8vw,26px)] w-[clamp(34px,6vw,90px)] rounded-full border border-neutral-200" />
        </div>
        <div className="mt-[5%] grid w-full grid-cols-3 gap-[3%]">
          {[0, 1, 2].map((i) => (
            <div key={i} className="aspect-[4/3] rounded-[8px] border border-neutral-100 bg-neutral-50" />
          ))}
        </div>
      </div>
    </Window>
  );
}

/** A deliberately dated "before" layout for before/after comparisons. */
function LegacyMock() {
  return (
    <div className="absolute inset-x-[7%] top-[10%] bottom-[-6%] bg-[#fafafa] p-[3%] ring-1 ring-black/10">
      <div className="mb-[3%] flex items-center justify-between bg-[#3b5998] px-[2%] py-[1.5%]">
        <i className="h-[clamp(5px,0.8vw,10px)] w-[18%] bg-white/80" />
        <span className="flex gap-[6px]">
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} className="h-[clamp(4px,0.6vw,8px)] w-[clamp(14px,2.5vw,36px)] bg-white/60" />
          ))}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-[2%]">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="border border-neutral-300 bg-white p-[6%]">
            <i className="block h-[clamp(3px,0.5vw,6px)] w-full bg-neutral-300" />
            <i className="mt-[10%] block h-[clamp(8px,1.4vw,20px)] w-2/3 bg-neutral-400" />
          </div>
        ))}
      </div>
      <div className="mt-[3%] grid grid-cols-6 gap-[1%]">
        {Array.from({ length: 24 }, (_, i) => (
          <i key={i} className="h-[clamp(4px,0.7vw,9px)] bg-neutral-300" />
        ))}
      </div>
    </div>
  );
}
