import CrusadeSheet from "@/components/CrusadeSheet";
import PageBackground from "@/components/PageBackground";
import Sidebar from "@/components/Sidebar";
import { sample_units } from "@/data/crusade";

export default function Lab2Page() {
  return (
    <main className="flex flex-1">
      <PageBackground src="/backgrounds/wh40k-gamewatcher-Filip-Galekovic.jpg" />
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <CrusadeSheet units={sample_units} />
      </div>
    </main>
  );
}
