import Link from "next/link";
import type { Metadata } from "next";
import { illustrations } from "@/components/illustrations/meta";

export const metadata: Metadata = { title: "Lab", robots: { index: false } };

/** Index of isolated illustration demos. */
export default function LabIndex() {
  return (
    <main className="mx-auto max-w-4xl px-4 pt-40 pb-24 sm:px-8">
      <h1 className="text-3xl font-semibold tracking-heading text-heading">Illustration lab</h1>
      <p className="mt-2 text-muted">Each illustration, on its own, for inspecting timing and responsiveness.</p>
      <ul className="mt-10 grid gap-3">
        {illustrations.map((i) => (
          <li key={i.name}>
            <Link
              href={`/lab/${i.name}`}
              className="block rounded-2xl border border-line bg-white p-5 transition-shadow hover:shadow-card"
            >
              <p className="text-xs font-medium tracking-wide text-subtle uppercase">{i.section}</p>
              <p className="mt-1 font-mono text-lg text-ink">{`<${i.title} />`}</p>
              <p className="mt-1 text-sm text-muted">{i.description}</p>
            </Link>
          </li>
        ))}
        <li>
          <Link href="/lab/globe-3d" className="block rounded-2xl border border-line bg-white p-5 transition-shadow hover:shadow-card">
            <p className="text-xs font-medium tracking-wide text-subtle uppercase">Aceternity UI · reference</p>
            <p className="mt-1 font-mono text-lg text-ink">{"<Globe3DDemo />"}</p>
            <p className="mt-1 text-sm text-muted">The unmodified 3D Globe demo, for comparison with the source.</p>
          </Link>
        </li>
        <li>
          <Link href="/lab/ui-demos" className="block rounded-2xl border border-line bg-white p-5 transition-shadow hover:shadow-card">
            <p className="text-xs font-medium tracking-wide text-subtle uppercase">Aceternity UI · reference</p>
            <p className="mt-1 font-mono text-lg text-ink">{"<StatefulButtonDemo /> · <TextGenerateEffectDemo />"}</p>
            <p className="mt-1 text-sm text-muted">The unmodified demos, for comparison with the source.</p>
          </Link>
        </li>
      </ul>
    </main>
  );
}
