import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { illustrations, type IllustrationName } from "@/components/illustrations/meta";
import { LabStage } from "@/components/lab/LabStage";

type Props = { params: Promise<{ name: string }> };

export function generateStaticParams() {
  return illustrations.map((i) => ({ name: i.name }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params;
  const item = illustrations.find((i) => i.name === name);
  return { title: item ? `Lab: ${item.title}` : "Lab", robots: { index: false } };
}

export default async function LabItem({ params }: Props) {
  const { name } = await params;
  const item = illustrations.find((i) => i.name === name);
  if (!item) notFound();

  return (
    <main className="mx-auto max-w-6xl px-4 pt-36 pb-24 sm:px-8">
      <Link href="/lab" className="text-sm font-medium text-muted hover:text-ink">← All illustrations</Link>
      <p className="mt-6 text-xs font-medium tracking-wide text-subtle uppercase">{item.section}</p>
      <h1 className="mt-1 font-mono text-2xl text-ink">{`<${item.title} />`}</h1>
      <p className="mt-2 mb-8 max-w-2xl text-muted">{item.description}</p>
      <LabStage name={item.name as IllustrationName} />
    </main>
  );
}
