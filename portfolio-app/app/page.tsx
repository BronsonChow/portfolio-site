import Footer, { FooterLink } from "@/components/general/Footer";

const credit = (
  <>
    <p>
      <FooterLink href="https://nextjs.org/">Next.js</FooterLink> and Tailwind CSS
    </p>
    <p>
      Icons sourced from : <FooterLink href="https://fontawesome.com/">Font Awesome</FooterLink>
    </p>
  </>
);

export default function Home() {
  return (
    <>
      <main className="mx-auto flex w-full max-w-content-width flex-1 items-center justify-center">
        <h1 className="text-home-title leading-tight noto-page-title tracking-tight">Bronson Chow</h1>
      </main>
      <Footer
        left={{ title: "About", content: <p>Personal portfolio of sorts</p> }}
        middle={{ title: "Built With", content: credit }}
      />
    </>
  );
}
