import CrusadeWorkspace from "@/components/CrusadeWorkspace";
import PageBackground from "@/components/PageBackground";
import { sample_units } from "@/data/crusade";

export default function Lab2Page() {
  return (
    <main className="flex flex-1">
      <PageBackground src="/backgrounds/wh40k-gamewatcher-Filip-Galekovic.jpg" />
      <CrusadeWorkspace units={sample_units} />
    </main>
  );
}
