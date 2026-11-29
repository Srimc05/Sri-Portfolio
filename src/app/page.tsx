import { PageFrame } from "@/components/layout/PageFrame";
import { Hero } from "@/components/hero/Hero";
import { Process } from "@/components/sections/Process";
import { Services } from "@/components/sections/Services";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { Proof } from "@/components/sections/Proof";
import { FinalCta } from "@/components/sections/FinalCta";

export default function Home() {
  return (
    <PageFrame>
      <main id="main">
        <Hero />
        <Process />
        <Services />
        <SelectedWork />
        <Proof />
        <FinalCta />
      </main>
    </PageFrame>
  );
}
