import Link from "next/link";
import type { Metadata } from "next";
import StatefulButtonDemo from "@/components/stateful-button-demo";
import TextGenerateEffectDemo from "@/components/text-generate-effect-demo";
import TerminalDemo from "@/components/terminal-demo";
import CloudShaderDemo from "@/components/cloud-shader-demo";

export const metadata: Metadata = { title: "Lab: Aceternity demos", robots: { index: false } };

/** Unmodified Aceternity demos (Stateful Button, Text Generate Effect), for comparison with the source. */
export default function UiDemosPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 pt-16 pb-32 sm:px-8">
      <Link href="/lab" className="text-sm font-medium text-muted hover:text-ink">← All illustrations</Link>
      <h1 className="mt-6 font-mono text-2xl text-ink">Aceternity demos</h1>
      <section className="mt-10 rounded-2xl border border-line p-6">
        <p className="font-mono text-sm text-subtle">{"<StatefulButtonDemo />"}</p>
        <StatefulButtonDemo />
      </section>
      <section className="mt-6 rounded-2xl border border-line p-6">
        <p className="font-mono text-sm text-subtle">{"<TextGenerateEffectDemo />"}</p>
        <TextGenerateEffectDemo />
      </section>
      <section className="mt-6 rounded-2xl border border-line p-6">
        <p className="font-mono text-sm text-subtle">{"<TerminalDemo />"}</p>
        <TerminalDemo />
      </section>
      <section className="mt-6 rounded-2xl border border-line p-6">
        <p className="font-mono text-sm text-subtle">{"<CloudShaderDemo />"}</p>
        <CloudShaderDemo />
      </section>
    </main>
  );
}
