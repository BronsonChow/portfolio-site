import CrusadeSheet from "@/components/CrusadeSheet";
import PageBackground from "@/components/PageBackground";
import { sample_units } from "@/data/crusade";

export default function Lab2Page() {
  return (
    <main className="flex flex-1 flex-col">
      <PageBackground src="/backgrounds/wh40k-gamewatcher-Filip-Galekovic.jpg" />
      <CrusadeSheet units={sample_units} />
    </main>
  );
}
