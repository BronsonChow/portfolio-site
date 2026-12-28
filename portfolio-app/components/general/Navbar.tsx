"use client";

import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import logo from "@/app/icon.svg";
import * as NavigationMenu from "@radix-ui/react-navigation-menu";
import { useTheme } from "next-themes";
import { config } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSun, faMoon, faUpRightFromSquare } from "@fortawesome/free-solid-svg-icons";
import {
  site_projects,
  ext_projects,
  csc_436,
  type NavItem,
} from "@/data/navigation";
import Caret from "@/components/general/Caret";
import LoginModal from "@/components/general/LoginModal";
import UserMenu from "@/components/general/UserMenu";

// Font Awesome's CSS is loaded in globals.css instead of being injected at runtime
config.autoAddCss = false;

const styles = {
  // header bar
  header: "sticky top-0 z-50 w-full navbar-border bg-navbar noto-navbar transition-colors",
  header_scrolled:
    "bg-navbar/95 backdrop-blur-lg supports-[backdrop-filter]:bg-navbar/80",
  nav: "mx-auto flex h-navbar-height w-full max-w-content-width items-center justify-between px-navbar-padding",
  brand: "group flex h-nav-button items-center rounded-nav-button px-brand-padding-x transition-colors hover:bg-accent",
  brand_logo: "block h-brand-logo bg-brand-logo transition-colors group-hover:bg-brand-logo-hover mask-contain mask-center mask-no-repeat",

  // desktop dropdown menus
  menu_root: "relative z-10 hidden max-w-max flex-1 items-center justify-center md:flex",
  menu_list: "group flex flex-1 list-none items-center justify-center gap-nav-button-gap",
  trigger:
    "group inline-flex min-h-nav-button w-max items-center justify-center rounded-nav-button bg-transparent px-nav-button-padding-x py-nav-button-padding-y text-nav noto-nav-button transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none data-[state=open]:bg-accent/50",
  caret: "relative top-px ml-1",
  content:
    "left-0 top-0 w-full bg-popover p-1 data-[motion^=from-]:animate-in data-[motion^=to-]:animate-out data-[motion^=from-]:fade-in data-[motion^=to-]:fade-out data-[motion=from-end]:slide-in-from-right-52 data-[motion=from-start]:slide-in-from-left-52 data-[motion=to-end]:slide-out-to-right-52 data-[motion=to-start]:slide-out-to-left-52 duration-(--collapse-duration) md:absolute md:w-auto",
  popover_grid: "grid w-popover-width grid-cols-2 gap-popover-gap rounded-popover popover-grid-border bg-popover-grid-background p-popover-padding shadow",
  dropdown_note: "text-menu-note text-muted-foreground",
  dropdown_note_link: "noto-menu-link text-foreground hover:underline",
  viewport_wrapper: "absolute top-full left-0 flex justify-center",
  viewport:
    "relative box-content mt-popover-offset h-[var(--radix-navigation-menu-viewport-height)] w-full origin-top overflow-hidden rounded-popover popover-border bg-popover text-popover-foreground shadow data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:slide-in-from-top-4 data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:slide-out-to-top-4 duration-(--collapse-duration) md:w-[var(--radix-navigation-menu-viewport-width)]",

  // menu items (global)
  menu_item:
    "relative isolate flex h-full w-full flex-row gap-x-menu-item-gap overflow-hidden rounded-menu-item p-menu-item-padding hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none",
  menu_item_disabled:
    "relative isolate flex h-full w-full flex-row gap-x-menu-item-gap overflow-hidden rounded-menu-item p-menu-item-padding cursor-not-allowed opacity-50",
  menu_item_icon:
    "pointer-events-none absolute top-1/2 right-menu-item-icon-right mt-menu-item-icon-y -z-10 size-menu-item-icon -translate-y-1/2 text-menu-item-icon/(--menu-item-icon-opacity)",
  menu_item_title: "text-menu-title noto-menu-title",
  menu_item_external: "ml-menu-item-external-gap size-menu-item-external text-muted-foreground",
  menu_item_description: "text-menu-description text-muted-foreground",

  // dark-mode & mobile dropdown button
  icon_button:
    "inline-flex size-nav-button shrink-0 items-center justify-center rounded-icon-button icon-button-border bg-icon-button text-icon-button-foreground transition-colors hover:bg-icon-button-hover hover:text-icon-button-hover-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  hamburger_line:
    "absolute left-0 h-0.5 w-full rounded-full bg-current transition-all duration-(--collapse-duration)",

  // mobile menu
  mobile_menu:
    "fixed top-navbar-height right-0 bottom-0 left-0 z-40 flex flex-col overflow-hidden noto-navbar border-mobile-menu bg-navbar/95 backdrop-blur-lg supports-[backdrop-filter]:bg-navbar/80 md:hidden",
  mobile_menu_inner: "size-full overflow-y-auto p-navbar-padding ease-out animate-in zoom-in-[0.97] duration-(--collapse-duration)",
  mobile_menu_label: "text-menu-label",
};

const cancel_hover = (e: React.PointerEvent) => e.preventDefault();
const click_only_trigger = { onPointerMove: cancel_hover, onPointerLeave: cancel_hover };
const click_only_panel = { onPointerEnter: cancel_hover, onPointerLeave: cancel_hover };

export default function Navbar() {
  const [open, set_open] = useState(false);
  const scrolled = useScroll(10);

  // prevents scroll while open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // mobile adaptive window
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 48rem)");
    const on_change = () => desktop.matches && set_open(false);
    desktop.addEventListener("change", on_change);
    return () => desktop.removeEventListener("change", on_change);
  }, []);

  return (
    <header
      className={`${styles.header} ${scrolled ? styles.header_scrolled : ""}`}
    >
      <nav className={styles.nav}>
        <div className="flex items-center gap-nav-gap">
          <Link href="/" className={styles.brand} aria-label="bChow home">
            <span
              className={styles.brand_logo}
              style={{ maskImage: `url(${logo.src})`, aspectRatio: `${logo.width} / ${logo.height}` }}
              aria-hidden="true"
            />
          </Link>

          <NavigationMenu.Root className={styles.menu_root}>
            <NavigationMenu.List className={styles.menu_list}>
              <NavigationMenu.Item>
                <NavigationMenu.Trigger className={styles.trigger} {...click_only_trigger}>
                  Site Projects <Caret size="size-caret" className={styles.caret} />
                </NavigationMenu.Trigger>
                <NavigationMenu.Content className={styles.content} {...click_only_panel}>
                  <ul className={styles.popover_grid}>
                    {site_projects.map((item) => (
                      <li key={item.title}>
                        <ListItem {...item} />
                      </li>
                    ))}
                  </ul>
                  <div className="p-popover-padding">
                    <p className={styles.dropdown_note}>
                      Under construction{" "}:{" "}
                      <Link href="https://bchow.netlify.app/index.html" className={styles.dropdown_note_link}>
                        Visit the old site
                      </Link>
                    </p>
                  </div>
                </NavigationMenu.Content>
              </NavigationMenu.Item>

              <NavigationMenu.Item>
                <NavigationMenu.Trigger className={styles.trigger} {...click_only_trigger}>
                  External Projects <Caret size="size-caret" className={styles.caret} />
                </NavigationMenu.Trigger>
                <NavigationMenu.Content className={styles.content} {...click_only_panel}>
                  <ul className={styles.popover_grid}>
                    {ext_projects.map((item) => (
                      <li key={item.title}>
                        <ListItem {...item} />
                      </li>
                    ))}
                  </ul>
                  <div className="p-popover-padding">
                    <p className={styles.dropdown_note}>
                      Completion time: Heat Death of the Universe
                    </p>
                  </div>
                </NavigationMenu.Content>
              </NavigationMenu.Item>

              <NavigationMenu.Item>
                <NavigationMenu.Trigger className={styles.trigger} {...click_only_trigger}>
                  CSC 436 <Caret size="size-caret" className={styles.caret} />
                </NavigationMenu.Trigger>
                <NavigationMenu.Content className={styles.content} {...click_only_panel}>
                  <ul className={styles.popover_grid}>
                    {csc_436.map((item) => (
                      <li key={item.title}>
                        <ListItem {...item} />
                      </li>
                    ))}
                  </ul>
                  <div className="p-popover-padding">
                    <p className={styles.dropdown_note}>
                      CSC 436 - Modern Web Development Projects
                    </p>
                  </div>
                </NavigationMenu.Content>
              </NavigationMenu.Item>
            </NavigationMenu.List>

            <div className={styles.viewport_wrapper}>
              <NavigationMenu.Viewport className={styles.viewport} {...click_only_panel} />
            </div>
          </NavigationMenu.Root>
        </div>

        <div className="flex items-center gap-icon-button-gap">
          <UserMenu />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => set_open(!open)}
            className={`${styles.icon_button} md:hidden`}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label="Toggle menu"
          >
            <MenuToggleIcon open={open} />
          </button>
        </div>
      </nav>

      <MobileMenu open={open} on_navigate={() => set_open(false)}>
        <NavigationMenu.Root className="max-w-full">
          <div className="flex w-full flex-col gap-y-mobile-menu-gap">
            <span className={styles.mobile_menu_label}>Site Projects</span>
            {site_projects.map((item) => (
              <ListItem key={item.title} {...item} />
            ))}

            <span className={styles.mobile_menu_label}>External Projects</span>
            {ext_projects.map((item) => (
              <ListItem key={item.title} {...item} />
            ))}

            <span className={styles.mobile_menu_label}>CSC 436</span>
            {csc_436.map((item) => (
              <ListItem key={item.title} {...item} />
            ))}
          </div>
        </NavigationMenu.Root>
      </MobileMenu>

      <Suspense fallback={null}>
        <LoginModal />
      </Suspense>
    </header>
  );
}

function MobileMenu({
  open,
  on_navigate,
  children,
}: {
  open: boolean;
  on_navigate: () => void;
  children: React.ReactNode;
}) {
  if (!open || typeof window === "undefined") return null;

  return createPortal(
    <div
      id="mobile-menu"
      className={styles.mobile_menu}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a")) on_navigate();
      }}
    >
      <div className={styles.mobile_menu_inner}>
        {children}
      </div>
    </div>,
    document.body,
  );
}

function ListItem({ title, description, href, icon, external, disabled }: NavItem) {
  const content = (
    <>
      {icon && <FontAwesomeIcon icon={icon} className={styles.menu_item_icon} />}
      <div className="flex flex-col items-start justify-center">
        <span className={styles.menu_item_title}>
          {title}
          {external && <FontAwesomeIcon icon={faUpRightFromSquare} className={styles.menu_item_external} />}
        </span>
        {description && (
          <span className={styles.menu_item_description}>{description}</span>
        )}
      </div>
    </>
  );

  // disabled items aren't links: they can't be clicked or reached with Tab
  if (disabled) {
    return (
      <div className={styles.menu_item_disabled} aria-disabled="true">
        {content}
      </div>
    );
  }

  const new_tab = href.startsWith("http");

  return (
    <NavigationMenu.Link asChild>
      <Link
        href={href}
        className={styles.menu_item}
        {...(new_tab && { target: "_blank", rel: "noopener noreferrer" })}
      >
        {content}
      </Link>
    </NavigationMenu.Link>
  );
}

function ThemeToggle() {
  const { resolvedTheme: resolved_theme, setTheme: set_theme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => set_theme(resolved_theme === "dark" ? "light" : "dark")}
      className={styles.icon_button}
      aria-label="Toggle dark mode"
    >
      <FontAwesomeIcon icon={faSun} className="size-icon dark:hidden" />
      <FontAwesomeIcon icon={faMoon} className="hidden size-icon dark:block" />
    </button>
  );
}

// hamburger animation
function MenuToggleIcon({ open }: { open: boolean }) {
  const line = styles.hamburger_line;
  return (
    <span className="relative block h-3.5 w-4" aria-hidden="true">
      <span className={`${line} ${open ? "top-1.5 rotate-45" : "top-0"}`} />
      <span className={`${line} top-1.5 ${open ? "opacity-0" : "opacity-100"}`} />
      <span className={`${line} ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
    </span>
  );
}

// prevents UI tearing (hook)
function useScroll(threshold: number) {
  return useSyncExternalStore(
    subscribe_to_scroll,
    () => window.scrollY > threshold,
    () => false,
  );
}

function subscribe_to_scroll(on_change: () => void) {
  window.addEventListener("scroll", on_change, { passive: true });
  return () => window.removeEventListener("scroll", on_change);
}
