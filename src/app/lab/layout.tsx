import { notFound } from "next/navigation";

/**
 * The lab (illustration sandboxes and unmodified Aceternity demos) is a development tool.
 * In production builds every /lab route returns 404, so visitors never land on demo content.
 */
export default function LabLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === "production") notFound();
  return children;
}
