"use client";

import { useEffect, useId, useRef, useState, type SubmitEvent } from "react";
import { useSearchParams } from "next/navigation";
import GoogleButton from "@/components/general/GoogleButton";
import Modal from "@/components/general/Modal";
import { create_browser_supabase } from "@/lib/supabase/client";

const styles = {
  body: "flex flex-col items-center gap-login-modal-gap p-modal-padding text-center font-modal",
  form: "flex w-full flex-col gap-login-modal-gap",
  fields: "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-login-modal-gap text-left text-login-field",
  input: "w-full min-w-0 rounded-sheet-input border-sheet-input bg-sheet-input px-login-input-x py-login-input-y text-sheet-input-foreground placeholder:text-sheet-input-foreground/(--login-placeholder-opacity) focus-visible:outline-2 focus-visible:outline-ring",
  submit: "w-full rounded-icon-button bg-icon-button px-modal-submit-x py-login-input-y text-login-field text-icon-button-foreground noto-modal-submit transition-colors enabled:hover:bg-icon-button-hover enabled:hover:text-icon-button-hover-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60",
  text: "text-muted-foreground",
  error: "text-delete",
};

const error_messages: Record<string, string> = {
  cancelled: "Sign-in was cancelled.",
  failed: "Sign-in didn't go through. Please try again.",
};

const LOGIN_PARAMS = ["login", "error"];

export function open_login_modal() {
  const url = new URL(window.location.href);
  url.searchParams.set("login", "");
  window.history.replaceState(null, "", url);
}

function close_login_modal() {
  const url = new URL(window.location.href);
  if (!LOGIN_PARAMS.some((param) => url.searchParams.has(param))) return;
  for (const param of LOGIN_PARAMS) url.searchParams.delete(param);
  window.history.replaceState(null, "", url);
}

function current_path() {
  const url = new URL(window.location.href);
  for (const param of LOGIN_PARAMS) url.searchParams.delete(param);
  return `${url.pathname}${url.search}`;
}

export default function LoginModal() {
  const search_params = useSearchParams();
  const open = search_params.has("login");
  const error_code = search_params.get("error");
  const [redirecting, set_redirecting] = useState(false);
  const [sign_in_error, set_sign_in_error] = useState(false);
  const form_ref = useRef<HTMLFormElement>(null);
  const username_ref = useRef<HTMLInputElement>(null);
  const username_id = useId();
  const password_id = useId();

  useEffect(() => {
    const on_page_show = (event: PageTransitionEvent) => {
      if (event.persisted) set_redirecting(false);
    };
    window.addEventListener("pageshow", on_page_show);
    return () => window.removeEventListener("pageshow", on_page_show);
  }, []);

  // Modal opens the dialog in its own effect, which runs before this one
  useEffect(() => {
    if (open) username_ref.current?.focus();
  }, [open]);

  // TODO: sign in with Supabase (step 2)
  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  const sign_in_with_google = async () => {
    set_redirecting(true);
    set_sign_in_error(false);

    const callback = new URL("/auth/callback", window.location.origin);
    callback.searchParams.set("next", current_path());

    const { error } = await create_browser_supabase().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callback.toString() },
    });

    if (error) {
      set_redirecting(false);
      set_sign_in_error(true);
    }
  };

  const message = sign_in_error
    ? error_messages.failed
    : error_code
      ? (error_messages[error_code] ?? error_messages.failed)
      : null;

  return (
    <Modal
      open={open}
      title="Log In"
      size="login"
      on_request_close={close_login_modal}
      on_closed={() => {
        set_redirecting(false);
        set_sign_in_error(false);
        form_ref.current?.reset();
        close_login_modal();
      }}
    >
      <div className={styles.body}>
        {message && (
          <p className={styles.error} role="alert">
            {message}
          </p>
        )}

        <form ref={form_ref} className={styles.form} onSubmit={submit}>
          <div className={styles.fields}>
            <label htmlFor={username_id}>Username :</label>
            <input
              ref={username_ref}
              id={username_id}
              name="username"
              type="text"
              placeholder="email or username"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
              className={styles.input}
            />

            <label htmlFor={password_id}>Password :</label>
            <input
              id={password_id}
              name="password"
              type="password"
              placeholder="password"
              autoComplete="current-password"
              required
              className={styles.input}
            />
          </div>

          <button type="submit" className={styles.submit} disabled={redirecting}>
            Log in
          </button>
        </form>

        <p className={styles.text}>or</p>

        <GoogleButton
          variant="full"
          label="Sign in with Google"
          onClick={sign_in_with_google}
          disabled={redirecting}
        />

        {redirecting && (
          <p className={styles.text} role="status">
            Redirecting to Google...
          </p>
        )}
      </div>
    </Modal>
  );
}
