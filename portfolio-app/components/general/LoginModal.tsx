"use client";

import { useEffect, useId, useRef, useState, type SubmitEvent } from "react";
import { useSearchParams } from "next/navigation";
import GoogleButton from "@/components/general/GoogleButton";
import Modal from "@/components/general/Modal";
import { text_field } from "@/components/general/styles";
import { create_browser_supabase } from "@/lib/supabase/client";

const styles = {
  body: "flex flex-col items-center gap-login-modal-gap p-modal-padding text-center font-modal",
  form: "flex w-full flex-col gap-login-modal-gap",
  fields: "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-login-modal-gap text-left text-text-field",
  input: `w-full ${text_field}`,
  submit: "w-full rounded-icon-button bg-icon-button px-modal-submit-x py-text-field-y text-text-field text-icon-button-foreground noto-modal-submit transition-colors enabled:hover:bg-icon-button-hover enabled:hover:text-icon-button-hover-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60",
  text: "text-muted-foreground",
  error: "text-delete",
};

const error_messages: Record<string, string> = {
  cancelled: "Sign-in was cancelled",
  failed: "Uh oh! Sign-in failed",
  username: "Usernames don't work yet",

  // Supabase error codes
  invalid_credentials: "Wrong email or password",
  email_not_confirmed: "Please confirm your email first",
  over_request_rate_limit: `Too many attempts. Please try again in 5 minutes`,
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
  const [pending, set_pending] = useState<"password" | "google" | null>(null);
  const [sign_in_error, set_sign_in_error] = useState<string | null>(null);
  const error_code = sign_in_error ?? search_params.get("error");
  const attempt = useRef(0);
  const form_ref = useRef<HTMLFormElement>(null);
  const username_ref = useRef<HTMLInputElement>(null);
  const username_id = useId();
  const password_id = useId();

  useEffect(() => {
    const on_page_show = (event: PageTransitionEvent) => {
      if (event.persisted) set_pending(null);
    };
    window.addEventListener("pageshow", on_page_show);
    return () => window.removeEventListener("pageshow", on_page_show);
  }, []);

  useEffect(() => {
    if (open) username_ref.current?.focus();
  }, [open]);

  const sign_in_with_password = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;

    const data = new FormData(event.currentTarget);
    const email = String(data.get("username")).trim();
    const password = String(data.get("password"));

    // TODO: look up the email for a username (step 4)
    if (!email.includes("@")) {
      set_sign_in_error("username");
      return;
    }

    const current_attempt = ++attempt.current;
    set_pending("password");
    set_sign_in_error(null);

    const { error } = await create_browser_supabase().auth.signInWithPassword({ email, password });
    if (attempt.current !== current_attempt) return;

    set_pending(null);
    if (error) set_sign_in_error(error.code ?? "failed");
    else close_login_modal();
  };

  const sign_in_with_google = async () => {
    set_pending("google");
    set_sign_in_error(null);

    const callback = new URL("/auth/callback", window.location.origin);
    callback.searchParams.set("next", current_path());

    const { error } = await create_browser_supabase().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callback.toString() },
    });

    if (error) {
      set_pending(null);
      set_sign_in_error("failed");
    }
  };

  const message = error_code && !pending ? (error_messages[error_code] ?? error_messages.failed) : null;

  return (
    <Modal
      open={open}
      title="Log In"
      size="login"
      on_request_close={close_login_modal}
      on_closed={() => {
        attempt.current++;
        set_pending(null);
        set_sign_in_error(null);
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

        <form ref={form_ref} className={styles.form} onSubmit={sign_in_with_password}>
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

          <button type="submit" className={styles.submit} disabled={pending !== null}>
            {pending === "password" ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className={styles.text}>or</p>

        <GoogleButton
          variant="full"
          label="Sign in with Google"
          onClick={sign_in_with_google}
          disabled={pending !== null}
        />

        {pending === "google" && (
          <p className={styles.text} role="status">
            Redirecting to Google...
          </p>
        )}
      </div>
    </Modal>
  );
}
