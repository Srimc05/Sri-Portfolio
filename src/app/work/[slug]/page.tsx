import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCaseStudy, publishedCaseStudies } from "@/content/work";
import { PageFrame } from "@/components/layout/PageFrame";
import { CaseStudyView } from "@/components/work/CaseStudyView";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return publishedCaseStudies().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return {};
  return {
    title: `${study.title} case study`,
    description: study.summary,
    openGraph: { title: `${study.title} case study`, description: study.summary },
    // keep sample case studies out of search results until they're real
    robots: study.placeholder ? { index: false } : undefined,
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();
  const list = publishedCaseStudies();
  const i = list.indexOf(study);
  const next = list[(i + 1) % list.length];
  return (
    <PageFrame>
      <main id="main">
        <CaseStudyView study={study} next={next} />
      </main>
    </PageFrame>
  );
}
