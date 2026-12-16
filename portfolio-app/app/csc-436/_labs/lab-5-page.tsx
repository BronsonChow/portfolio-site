import CrusadeWorkspace from "@/components/crusade/lab-5/components/CrusadeWorkspace";
import PageBackground from "@/components/general/PageBackground";

export default function Lab5Page() {
  return (
    <main className="flex flex-1">
      <PageBackground src="/backgrounds/wh40k-gamewatcher-Filip-Galekovic.jpg" />
      <CrusadeWorkspace />
    </main>
  );
}
