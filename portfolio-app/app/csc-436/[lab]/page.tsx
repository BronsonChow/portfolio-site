import type { Metadata } from "next";
import { notFound } from "next/navigation";

import Lab1Page from "../_labs/lab-1-page";
import Lab2Page from "../_labs/lab-2-page";
import Lab3Page from "../_labs/lab-3-page";

const labs = {
  "lab-1": Lab1Page,
  "lab-2": Lab2Page,
  "lab-3": Lab3Page,
};

type LabSlug = keyof typeof labs;
type Props = { params: Promise<{ lab: string }> };

const is_lab = (slug: string): slug is LabSlug => slug in labs;

export function generateStaticParams() {
  return Object.keys(labs).map((lab) => ({ lab }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lab } = await params;
  if (!is_lab(lab)) return {};
  return { title: `Lab ${lab.replace("lab-", "")} | CSC 436` };
}

export default async function LabPage({ params }: Props) {
  const { lab } = await params;
  if (!is_lab(lab)) notFound();
  const Lab = labs[lab];
  return <Lab />;
}
