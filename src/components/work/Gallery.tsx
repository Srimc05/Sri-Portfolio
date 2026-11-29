import Image from "next/image";
import type { CaseStudy } from "@/content/work";
import { cn } from "@/lib/utils";

type Shot = NonNullable<CaseStudy["gallery"]>[number];

/**
 * Case-study screenshots: desktop shots in a 2-column grid (16:10), phone shots in a row of
 * phone-shaped frames (390×844). Captions sit under each frame.
 */
export function Gallery({ shots }: { shots: Shot[] }) {
  const desktop = shots.filter((s) => s.device === "desktop");
  const phone = shots.filter((s) => s.device === "phone");

  return (
    <div className="space-y-10 md:space-y-14">
      {desktop.length > 0 && (
        <ul className="grid grid-cols-1 gap-x-5 gap-y-8 md:grid-cols-2">
          {desktop.map((s) => (
            <li key={s.src} className="min-w-0">
              <Frame className="aspect-[16/10] rounded-[16px]">
                <Image src={s.src} alt={s.alt} fill sizes="(min-width: 1024px) 470px, (min-width: 768px) 50vw, 100vw" className="object-cover object-top" />
              </Frame>
              <Caption>{s.caption}</Caption>
            </li>
          ))}
        </ul>
      )}

      {phone.length > 0 && (
        <div className="rounded-[22px] bg-card px-5 py-8 ring-1 ring-white/60 sm:px-8 md:py-12">
          <ul className="mx-auto grid max-w-[720px] grid-cols-3 gap-3 sm:gap-6">
            {phone.map((s) => (
              <li key={s.src} className="min-w-0">
                <Frame className="aspect-[390/844] rounded-[14px] sm:rounded-[26px]">
                  <Image src={s.src} alt={s.alt} fill sizes="(min-width: 768px) 220px, 30vw" className="object-cover object-top" />
                </Frame>
                <Caption center>{s.caption}</Caption>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Frame({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("relative overflow-hidden bg-white shadow-[0_18px_40px_-24px_rgb(15_23_42_/_0.35)] ring-1 ring-black/[0.06]", className)}>
      {children}
    </div>
  );
}

function Caption({ children, center }: { children: React.ReactNode; center?: boolean }) {
  return <p className={cn("mt-3 text-[14px] font-medium text-muted", center && "text-center text-[13px]")}>{children}</p>;
}
