"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import type { User } from "@supabase/supabase-js";
import { open_login_modal } from "@/components/general/LoginModal";
import { create_browser_supabase } from "@/lib/supabase/client";
import { useUser } from "@/lib/supabase/use-user";

const styles = {
  placeholder: "size-user-button shrink-0",
  login_button: "inline-flex h-nav-button shrink-0 items-center justify-center rounded-icon-button icon-button-border bg-icon-button px-nav-button-padding-x text-nav text-icon-button-foreground noto-nav-button transition-colors hover:bg-icon-button-hover hover:text-icon-button-hover-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  wrapper: "relative flex",
  avatar_button: "inline-flex size-user-button shrink-0 items-center justify-center overflow-hidden rounded-user-button user-button-border bg-user-button text-user-button-foreground noto-user-button transition-[filter,border-color] hover:border-(--user-button-border-hover-color) hover:brightness-(--user-button-hover-brightness) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  avatar: "size-full object-cover",
  menu: "absolute top-full right-0 z-50 mt-dropdown-offset flex w-user-menu-width flex-col gap-dropdown-gap rounded-dropdown border-dropdown bg-popover p-dropdown-padding text-popover-foreground shadow animate-in fade-in slide-in-from-top-2",
  identity: "flex min-w-0 flex-col p-menu-item-padding",
  name: "truncate text-menu-title noto-menu-title",
  email: "truncate text-menu-description text-muted-foreground",
  sign_out: "w-full rounded-menu-item p-menu-item-padding text-left text-menu-title noto-menu-title hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none disabled:cursor-not-allowed disabled:opacity-60",
};

function profile(user: User) {
  const meta = user.user_metadata;
  const name: string = meta.full_name ?? meta.name ?? user.email ?? "Account";
  const avatar_url: string | undefined = meta.avatar_url ?? meta.picture;
  return { name, email: user.email, avatar_url, initial: name.charAt(0).toUpperCase() };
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
  const { name, email, avatar_url, initial } = profile(user);
  const [open, set_open] = useState(false);
  const [signing_out, set_signing_out] = useState(false);
  const [avatar_failed, set_avatar_failed] = useState(false);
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
        onClick={() => set_open(!open)}
        aria-expanded={open}
        aria-controls={menu_id}
        aria-label={`Account: ${name}`}
        title={name}
      >
        {avatar_url && !avatar_failed ? (
          <Image
            src={avatar_url}
            alt=""
            width={64}
            height={64}
            className={styles.avatar}
            onError={() => set_avatar_failed(true)}
          />
        ) : (
          <span aria-hidden>{initial}</span>
        )}
      </button>

      {open && (
        <div id={menu_id} className={styles.menu}>
          <div className={styles.identity}>
            <span className={styles.name}>{name}</span>
            {email && email !== name && <span className={styles.email}>{email}</span>}
          </div>
          <button type="button" className={styles.sign_out} onClick={sign_out} disabled={signing_out}>
            {signing_out ? "Signing out..." : "Sign out"}
          </button>
        </div>
      )}
    </div>
  );
}
