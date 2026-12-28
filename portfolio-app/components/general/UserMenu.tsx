"use client";

import { Fragment, useEffect, useId, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDragon, faFloppyDisk, faLock, faShrimp, faStar, faUnlock } from "@fortawesome/free-solid-svg-icons";
import type { User } from "@supabase/supabase-js";
import { open_login_modal } from "@/components/general/LoginModal";
import ShrimpScrapbookModal from "@/components/general/ShrimpScrapbookModal";
import { useProfileIcon } from "@/lib/profile-icon";
import { random_shrimp, type Shrimp } from "@/lib/shrimp-colors";
import { useShrimpScrapbook } from "@/lib/shrimp-scrapbook";
import { create_browser_supabase } from "@/lib/supabase/client";
import { useUser } from "@/lib/supabase/use-user";

const menu_button = "min-h-user-menu-button-height rounded-menu-item px-menu-item-padding text-left text-menu-title noto-menu-title transition-colors focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60";

const styles = {
  placeholder: "size-user-button shrink-0",
  login_button: "inline-flex h-nav-button shrink-0 items-center justify-center rounded-icon-button icon-button-border bg-icon-button px-nav-button-padding-x text-nav text-icon-button-foreground noto-nav-button transition-colors hover:bg-icon-button-hover hover:text-icon-button-hover-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  wrapper: "relative flex",
  avatar_button: "inline-flex size-user-button shrink-0 items-center justify-center overflow-hidden rounded-user-button user-button-border transition-[filter,border-color] hover:border-(--user-button-border-hover-color) hover:brightness-(--user-button-hover-brightness) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  avatar_icon: "size-user-button-icon",
  star: "pointer-events-none absolute top-0 right-0 size-user-button-star user-button-star-border",
  roll_result: "pointer-events-none absolute inset-y-0 right-full mr-icon-button-gap flex w-max max-w-roll-result-width-mobile items-center text-right text-roll-result-mobile noto-menu-title text-balance max-md:bg-navbar md:max-w-roll-result-width md:text-roll-result",
  word: "inline-block whitespace-nowrap",
  letter: "inline-block bounce-letter",
  menu: "absolute top-full right-0 max-md:fixed max-md:top-navbar-height max-md:right-navbar-padding z-50 mt-popover-offset flex w-user-menu-width max-w-user-menu-width-mobile flex-col overflow-hidden rounded-modal modal-border bg-popover text-popover-foreground shadow-lg animate-in fade-in slide-in-from-top-2 duration-(--collapse-duration)",
  header: "flex min-h-modal-close min-w-0 flex-col justify-center modal-header-border bg-modal-header px-modal-padding",
  title: "truncate font-modal text-modal-title text-modal-header-foreground noto-modal-title",
  email: "truncate text-menu-description text-muted-foreground",
  body: "flex flex-col items-start gap-popover-gap p-modal-padding",
  shrimp_row: "flex w-full",
  icon_button: `flex w-user-menu-icon-button-width shrink-0 items-center justify-center enabled:hover:bg-accent ${menu_button}`,
  icon: "size-icon shrink-0",
  shrimp_count: "text-shrimp-count",
  menu_item: `flex w-user-menu-button-width items-center justify-between gap-menu-item-gap enabled:hover:bg-accent ${menu_button}`,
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
  const [unlocked_shrimp, set_shrimp] = useState(random_shrimp);
  const icon = useProfileIcon(user.id);
  const locked = icon.locked !== null;
  const shrimp = icon.locked ?? unlocked_shrimp;
  const scrapbook = useShrimpScrapbook(user.id);
  const is_saved = scrapbook.has(shrimp);
  const save_label = is_saved ? "Saved to the scrapbook" : "Save to the scrapbook";
  const [result, set_result] = useState<Shrimp["result"]>(null);
  const [open, set_open] = useState(false);
  const [scrapbook_open, set_scrapbook_open] = useState(false);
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

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => set_result(null), result.bounce_ms);
    return () => clearTimeout(timer);
  }, [result]);

  const randomize = () => {
    const next = random_shrimp();
    set_shrimp(next);
    set_result(next.result);
    icon.count_roll();
  };

  const toggle_lock = () => {
    set_shrimp(shrimp);
    icon.set_locked(locked ? null : shrimp);
  };

  // Focus moves to the avatar first, so it goes back there when the modal closes.
  const open_scrapbook = () => {
    button_ref.current?.focus();
    set_open(false);
    set_scrapbook_open(true);
  };

  const sign_out = async () => {
    set_signing_out(true);
    await Promise.all([icon.save_now(), scrapbook.save_now()]);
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
        style={shrimp.colors}
        onClick={() => set_open(!open)}
        aria-expanded={open}
        aria-controls={menu_id}
        aria-label={`Account: ${name}`}
        title={name}
      >
        <FontAwesomeIcon icon={shrimp.is_dragon ? faDragon : faShrimp} className={styles.avatar_icon} />
      </button>
      {shrimp.star && <FontAwesomeIcon icon={faStar} className={styles.star} style={shrimp.star} />}

      {open && (
        <p role="status" className={styles.roll_result}>
          {result && <BouncingText text={result.text} />}
        </p>
      )}

      {open && (
        <div id={menu_id} className={styles.menu}>
          <div className={styles.header}>
            <span className={styles.title}>{name}</span>
            {email && email !== name && <span className={styles.email}>{email}</span>}
          </div>
          <div className={styles.body}>
            <div className={styles.shrimp_row}>
              <button type="button" className={styles.menu_item} onClick={randomize} disabled={locked || result !== null}>
                Randomize my shrimp
                <span className={styles.shrimp_count}>{icon.count}</span>
              </button>
              <button
                type="button"
                className={styles.icon_button}
                onClick={toggle_lock}
                aria-label="Lock the shrimp"
                aria-pressed={locked}
                title={locked ? "Unlock the shrimp" : "Lock the shrimp"}
              >
                <FontAwesomeIcon icon={locked ? faLock : faUnlock} className={styles.icon} />
              </button>
              <button
                type="button"
                className={styles.icon_button}
                onClick={() => scrapbook.add(shrimp)}
                disabled={is_saved}
                aria-label={save_label}
                title={save_label}
              >
                <FontAwesomeIcon icon={faFloppyDisk} className={styles.icon} />
              </button>
            </div>
            <button type="button" className={styles.menu_item} onClick={open_scrapbook}>
              Shrimp Scrapbook
              <span className={styles.shrimp_count}>{scrapbook.saved.length}</span>
            </button>
            <button type="button" className={styles.sign_out} onClick={sign_out} disabled={signing_out}>
              {signing_out ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </div>
      )}

      <ShrimpScrapbookModal
        open={scrapbook_open}
        saved={scrapbook.saved}
        current={shrimp}
        on_pick={icon.set_locked}
        on_delete={scrapbook.remove}
        on_close={() => set_scrapbook_open(false)}
      />
    </div>
  );
}

function BouncingText({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((word, w) => {
          const start = words.slice(0, w).join(" ").length;
          return (
            <Fragment key={w}>
              {w > 0 && " "}
              <span className={styles.word}>
                {[...word].map((letter, i) => (
                  <span key={i} className={styles.letter} style={{ animationDelay: `${(start + i - text.length) * 40}ms` }}>
                    {letter}
                  </span>
                ))}
              </span>
            </Fragment>
          );
        })}
      </span>
    </>
  );
}
