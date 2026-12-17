import CrusadeWorkspace from "@/components/crusade/lab-3/CrusadeWorkspace";
import CrusadeFooter from "@/components/crusade/CrusadeFooter";
import PageBackground from "@/components/general/PageBackground";
import { sample_units } from "@/components/crusade/lab-3/data";

export default function Lab3Page() {
  return (
    <>
      <main className="flex flex-1">
        <PageBackground src="/backgrounds/wh40k-gamewatcher-Filip-Galekovic.jpg" />
        <CrusadeWorkspace units={sample_units} />
      </main>
      <CrusadeFooter />
    </>
  );
}
