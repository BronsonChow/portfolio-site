"use client";

import { useEffect, useId, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faShrimp, faStar } from "@fortawesome/free-solid-svg-icons";
import type { User } from "@supabase/supabase-js";
import { open_login_modal } from "@/components/general/LoginModal";
import { random_shrimp } from "@/lib/shrimp-colors";
import { create_browser_supabase } from "@/lib/supabase/client";
import { useUser } from "@/lib/supabase/use-user";

const menu_button = "min-h-user-menu-button-height rounded-menu-item px-menu-item-padding text-left text-menu-title noto-menu-title transition-colors focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60";

const styles = {
  placeholder: "size-user-button shrink-0",
  login_button: "inline-flex h-nav-button shrink-0 items-center justify-center rounded-icon-button icon-button-border bg-icon-button px-nav-button-padding-x text-nav text-icon-button-foreground noto-nav-button transition-colors hover:bg-icon-button-hover hover:text-icon-button-hover-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  wrapper: "relative flex",
  avatar_button: "inline-flex size-user-button shrink-0 items-center justify-center overflow-hidden rounded-user-button user-button-border transition-[filter,border-color] hover:border-(--user-button-border-hover-color) hover:brightness-(--user-button-hover-brightness) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  avatar_icon: "size-user-button-icon",
  star: "pointer-events-none absolute top-0 right-0 size-user-button-star text-user-button-star",
  menu: "absolute top-full right-0 z-50 mt-dropdown-offset flex w-user-menu-width flex-col overflow-hidden rounded-modal modal-border bg-popover text-popover-foreground shadow-lg animate-in fade-in slide-in-from-top-2",
  header: "flex min-h-modal-close min-w-0 flex-col justify-center modal-header-border bg-modal-header px-modal-padding",
  title: "truncate font-modal text-modal-title text-modal-header-foreground noto-modal-title",
  email: "truncate text-menu-description text-muted-foreground",
  body: "flex flex-col items-start gap-dropdown-gap p-modal-padding",
  menu_item: `w-user-menu-button-width enabled:hover:bg-accent ${menu_button}`,
  sign_out: `w-sign-out-width bg-icon-button text-icon-button-foreground enabled:hover:bg-icon-button-hover enabled:hover:text-icon-button-hover-foreground ${menu_button}`,
};

function profile(user: User) {
  const meta = user.user_metadata;
  const name: string = meta.full_name ?? meta.name ?? user.email ?? "Account";
  return { name, email: user.email };
}

export default function UserMenu() {
  const { user, loading } = useUser();

  if (loading) return <span className={styles.placeholder} aria-hidden />;
  if (!user) {
    return (
      <button type="button" className={styles.login_button} onClick={open_login_modal}>
        Log in
      </button>
    );
  }
  return <AccountMenu user={user} />;
}

function AccountMenu({ user }: { user: User }) {
  const { name, email } = profile(user);
  const [{ colors, has_star }, set_shrimp] = useState(random_shrimp);
  const [open, set_open] = useState(false);
  const [signing_out, set_signing_out] = useState(false);
  const wrapper_ref = useRef<HTMLDivElement>(null);
  const button_ref = useRef<HTMLButtonElement>(null);
  const menu_id = useId();

  useEffect(() => {
    if (!open) return;
    const on_pointer_down = (event: PointerEvent) => {
      if (!wrapper_ref.current?.contains(event.target as Node)) set_open(false);
    };
    const on_key_down = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      set_open(false);
      button_ref.current?.focus();
    };
    document.addEventListener("pointerdown", on_pointer_down);
    document.addEventListener("keydown", on_key_down);
    return () => {
      document.removeEventListener("pointerdown", on_pointer_down);
      document.removeEventListener("keydown", on_key_down);
    };
  }, [open]);

  const sign_out = async () => {
    set_signing_out(true);
    await create_browser_supabase().auth.signOut();
    set_signing_out(false);
    set_open(false);
  };

  return (
    <div ref={wrapper_ref} className={styles.wrapper}>
      <button
        ref={button_ref}
        type="button"
        className={styles.avatar_button}
        style={colors}
        onClick={() => set_open(!open)}
        aria-expanded={open}
        aria-controls={menu_id}
        aria-label={`Account: ${name}`}
        title={name}
      >
        <FontAwesomeIcon icon={faShrimp} className={styles.avatar_icon} />
      </button>
      {has_star && <FontAwesomeIcon icon={faStar} className={styles.star} />}

      {open && (
        <div id={menu_id} className={styles.menu}>
          <div className={styles.header}>
            <span className={styles.title}>{name}</span>
            {email && email !== name && <span className={styles.email}>{email}</span>}
          </div>
          <div className={styles.body}>
            <button type="button" className={styles.menu_item} onClick={() => set_shrimp(random_shrimp())}>
              Randomize the shrimp
            </button>
            <button type="button" className={styles.sign_out} onClick={sign_out} disabled={signing_out}>
              {signing_out ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
