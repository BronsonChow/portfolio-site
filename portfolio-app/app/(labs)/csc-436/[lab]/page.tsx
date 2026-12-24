import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import Lab1Page from "../_labs/lab-1-page";
import Lab2Page from "../_labs/lab-2-page";
import Lab3Page from "../_labs/lab-3-page";
import Lab5Page from "../_labs/lab-5-page";

const labs = {
  "lab-1": Lab1Page,
  "lab-2": Lab2Page,
  "lab-3": Lab3Page,
  "lab-5": Lab5Page,
};

type LabSlug = keyof typeof labs;
type Props = { params: Promise<{ lab: string }> };

const is_lab = (slug: string): slug is LabSlug => slug in labs;

export function generateStaticParams() {
  return Object.keys(labs).map((lab) => ({ lab }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lab } = await params;
  if (!is_lab(lab)) return { title: "Page Not Found" };
  return { title: `Lab ${lab.replace("lab-", "")} | CSC 436` };
}

async function LabContent({ params }: Props) {
  const { lab } = await params;
  if (!is_lab(lab)) notFound();
  const Lab = labs[lab];
  return <Lab />;
}

export default function LabPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <LabContent params={params} />
    </Suspense>
  );
}
