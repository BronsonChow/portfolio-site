"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { announcements } from "@/data/announcement";

const styles = {
  banner: "sticky top-navbar-bottom z-40 flex justify-center overflow-hidden px-announcement-edge-x",
  stripes: "absolute inset-y-0 right-0 -left-announcement-stripe-size announcement-stripes animate-announcement-stripes motion-reduce:animate-none",
  text: "relative bg-announcement-background px-announcement-text-x py-announcement-text-y text-center font-announcement text-announcement text-announcement-foreground noto-announcement",
  link: "underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-announcement-foreground",
};

export default function AnnouncementBanner() {
  const announcement = announcements[usePathname()];
  const shown = Boolean(announcement);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const banner = ref.current;
    if (!banner) return;
    const root = document.documentElement.style;
    const observer = new ResizeObserver(() => root.setProperty("--announcement-height", `${banner.getBoundingClientRect().height}px`));
    observer.observe(banner);
    return () => {
      observer.disconnect();
      root.removeProperty("--announcement-height");
    };
  }, [shown]);

  if (!announcement) return null;
  const { text, link } = announcement;

  return (
    <aside ref={ref} className={styles.banner} aria-label="Announcement">
      <div className={styles.stripes} aria-hidden="true" />
      <p className={styles.text}>
        {text}
        {link && (
          <>
            <Link href={link.href} className={styles.link}>
              {link.label}
            </Link>
          </>
        )}
      </p>
    </aside>
  );
}
