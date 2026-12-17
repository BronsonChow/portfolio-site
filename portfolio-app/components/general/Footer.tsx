import type { ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDiscord, faGithub } from "@fortawesome/free-brands-svg-icons";

const styles = {
  footer: "grid gap-footer-gap footer-border bg-background/(--hero-opacity) px-footer-x pt-footer-top pb-footer-bottom text-footer md:grid-cols-[1fr_2fr_1fr]",
  column: "flex flex-col gap-footer-line-gap",
  heading: "border-b-2 border-current pb-footer-line-gap text-footer-heading font-semibold",
  link: "underline underline-offset-2 transition-colors hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring",
};

type Column = { title: string; content: ReactNode };

function FooterColumn({ title, content }: Column) {
  return (
    <section className={styles.column}>
      <h2 className={styles.heading}>{title}</h2>
      {content}
    </section>
  );
}

export function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" className={styles.link}>
      {children}
    </a>
  );
}

const contact = (
  <>
    <p>
      <FontAwesomeIcon icon={faGithub} /> <FooterLink href="https://github.com/bronsonchow">GitHub</FooterLink>
    </p>
    <p>
      <FontAwesomeIcon icon={faDiscord} /> Discord : chow39
    </p>
    <p>&copy; 2026 Bronson Chow</p>
  </>
);

export default function Footer({ left, middle }: { left: Column; middle: Column }) {
  return (
    <footer className={styles.footer}>
      <FooterColumn {...left} />
      <FooterColumn {...middle} />
      <FooterColumn title="Contact" content={contact} />
    </footer>
  );
}
