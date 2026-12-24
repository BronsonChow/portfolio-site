import CrusadeWorkspace from "@/components/labs/lab-5/CrusadeWorkspace";
import CrusadeFooter from "@/components/labs/general/CrusadeFooter";
import PageBackground from "@/components/labs/general/PageBackground";

export default function Lab5Page() {
  return (
    <>
      <main className="flex flex-1">
        <PageBackground src="/backgrounds/wh40k-gamewatcher-Filip-Galekovic.jpg" />
        <CrusadeWorkspace />
      </main>
      <CrusadeFooter />
    </>
  );
}
