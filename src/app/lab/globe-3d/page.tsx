import Link from "next/link";
import type { Metadata } from "next";
import Globe3DDemo from "@/components/3d-globe-demo";

export const metadata: Metadata = { title: "Lab: 3D Globe (Aceternity demo)", robots: { index: false } };

/** The Aceternity 3D Globe demo, rendered as-is for comparison with the source. */
export default function Globe3DDemoPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 pt-36 pb-24 sm:px-8">
      <Link href="/lab" className="text-sm font-medium text-muted hover:text-ink">← All illustrations</Link>
      <h1 className="mt-6 font-mono text-2xl text-ink">{"<Globe3DDemo />"}</h1>
      <p className="mt-2 mb-8 max-w-2xl text-muted">Aceternity UI 3D Globe, unmodified demo.</p>
      <Globe3DDemo />
    </main>
  );
}
