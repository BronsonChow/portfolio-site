import Footer, { FooterLink } from "@/components/labs/general/Footer";

const general = <p>A Warhammer 40k crusade unit tracker, built for CSC 436.</p>;

const credit = (
  <>
    <p>
      Data sourced from : <FooterLink href="https://wahapedia.ru/">Wahapedia</FooterLink>
    </p>
    <p>Background art by Filip Galekovic</p>
    <p>
      Warhammer 40,000 is a trademark of <FooterLink href="https://www.warhammer.com/en-US/home/">Games Workshop</FooterLink>. This is an unofficial fan project.
    </p>
  </>
);

export default function CrusadeFooter() {
  return <Footer left={{ title: "General", content: general }} middle={{ title: "Credit", content: credit }} />;
}
