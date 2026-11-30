import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lab 1 | CSC 436",
};

export default function Lab1Page() {
  return (
    <main className="flex flex-1 flex-col">
      <iframe src="/csc-436/lab-1/lab-1.html" className="w-full flex-1 border-0" title="Lab 1" />
    </main>
  );
}
