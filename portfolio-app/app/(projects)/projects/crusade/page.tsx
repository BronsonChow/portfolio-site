import type { Metadata } from "next";
import CrusadeWorkspace from "@/components/crusade/sheet/components/CrusadeWorkspace";
import CrusadeFooter from "@/components/crusade/CrusadeFooter";
import PageBackground from "@/components/general/PageBackground";

export const metadata: Metadata = {
  title: "WH40k Crusade Sheet | Bronson Chow",
};

export default function CrusadePage() {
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
