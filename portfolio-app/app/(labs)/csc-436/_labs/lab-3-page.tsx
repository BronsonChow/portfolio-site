import CrusadeWorkspace from "@/components/labs/lab-3/CrusadeWorkspace";
import CrusadeFooter from "@/components/labs/general/CrusadeFooter";
import PageBackground from "@/components/labs/general/PageBackground";
import { sample_units } from "@/components/labs/lab-3/data";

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
