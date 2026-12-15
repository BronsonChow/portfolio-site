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
  text: "text-muted-foreground [overflow-wrap:anywhere]",
  link: "noto-menu-link text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60",
  error: "text-delete",
};

const error_messages: Record<string, string> = {
  cancelled: "Sign-in was cancelled",
  failed: "Uh oh! Sign-in failed",
  username: "Usernames don't work yet",
  signup_failed: "Uh oh! Sign-up failed",
  password_mismatch: "Passwords don't match",
  link_expired: "That link expired or was already used",
  confirmed: "Email confirmed! You can log in now",

  // Supabase error codes
  invalid_credentials: "Wrong email or password",
  email_not_confirmed: "Please confirm your email first",
  over_request_rate_limit: `Too many attempts. Please try again in 5 minutes`,
  over_email_send_rate_limit: "Too many emails sent. Please try again in 2 hours",
  email_address_invalid: "That email address doesn't work",
  email_address_not_authorized: "Can't send email to that address yet. Try Google instead",
  weak_password: "Password must be at least 8 characters",
};

const titles = { login: "Log In", signup: "Create Account", check_email: "Check Your Email" };

const MIN_PASSWORD_LENGTH = 8;

const LOGIN_PARAMS = ["login", "error"];

export function open_login_modal() {
  const url = new URL(window.location.href);
  url.searchParams.set("login", "");
  url.searchParams.delete("error");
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

function callback_url(flow?: "signup") {
  const url = new URL("/auth/callback", window.location.origin);
  url.searchParams.set("next", current_path());
  if (flow) url.searchParams.set("flow", flow);
  return url.toString();
}

export default function LoginModal() {
  const search_params = useSearchParams();
  const open = search_params.has("login");
  const [mode, set_mode] = useState<keyof typeof titles>("login");
  const [sent_to, set_sent_to] = useState("");
  const [pending, set_pending] = useState<"password" | "google" | null>(null);
  const [sign_in_error, set_sign_in_error] = useState<string | null>(null);
  const error_code = sign_in_error ?? search_params.get("error");
  const attempt = useRef(0);
  const form_ref = useRef<HTMLFormElement>(null);
  const username_ref = useRef<HTMLInputElement>(null);
  const username_id = useId();
  const password_id = useId();
  const confirm_id = useId();
  const signing_up = mode === "signup";

  useEffect(() => {
    const on_page_show = (event: PageTransitionEvent) => {
      if (event.persisted) set_pending(null);
    };
    window.addEventListener("pageshow", on_page_show);
    return () => window.removeEventListener("pageshow", on_page_show);
  }, []);

  useEffect(() => {
    if (open) username_ref.current?.focus();
  }, [open, mode]);

  const switch_mode = (next: "login" | "signup") => {
    set_mode(next);
    set_sign_in_error(null);
    open_login_modal();
  };

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;

    const data = new FormData(event.currentTarget);
    const email = String(data.get("username")).trim();
    const password = String(data.get("password"));

    // TODO: look up the email for a username (step 4)
    if (!signing_up && !email.includes("@")) {
      set_sign_in_error("username");
      return;
    }
    if (signing_up && password !== data.get("confirm")) {
      set_sign_in_error("password_mismatch");
      return;
    }

    const current_attempt = ++attempt.current;
    set_pending("password");
    set_sign_in_error(null);

    const { auth } = create_browser_supabase();
    const { data: result, error } = signing_up
      ? await auth.signUp({ email, password, options: { emailRedirectTo: callback_url("signup") } })
      : await auth.signInWithPassword({ email, password });
    if (attempt.current !== current_attempt) return;

    set_pending(null);
    if (error) {
      const fallback = signing_up ? "signup_failed" : "failed";
      set_sign_in_error(error.code && error.code in error_messages ? error.code : fallback);
    } else if (result.session) {
      close_login_modal();
    } else {
      set_sent_to(email);
      set_mode("check_email");
      open_login_modal();
    }
  };

  const sign_in_with_google = async () => {
    set_pending("google");
    set_sign_in_error(null);

    const { error } = await create_browser_supabase().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callback_url() },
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
      title={titles[mode]}
      size="login"
      on_request_close={close_login_modal}
      on_closed={() => {
        attempt.current++;
        set_pending(null);
        set_sign_in_error(null);
        set_mode("login");
        form_ref.current?.reset();
        close_login_modal();
      }}
    >
      {mode === "check_email" ? (
        <div className={styles.body}>
          <p role="status" className={styles.text}>
            We sent a confirmation link to {sent_to}. Open it to finish creating your account.
          </p>
          <p className={styles.text}>No email? Check your spam folder, or try logging in if you already have an account.</p>
          <button type="button" className={styles.link} onClick={() => switch_mode("login")} autoFocus>
            Back to log in
          </button>
        </div>
      ) : (
        <div className={styles.body}>
          {message && (
            <p className={error_code === "confirmed" ? styles.text : styles.error} role="alert">
              {message}
            </p>
          )}

          <form ref={form_ref} className={styles.form} onSubmit={submit}>
            <div className={styles.fields}>
              <label htmlFor={username_id}>{signing_up ? "Email :" : "Username :"}</label>
              <input
                ref={username_ref}
                id={username_id}
                name="username"
                type={signing_up ? "email" : "text"}
                placeholder={signing_up ? "email" : "email or username"}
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
                autoComplete={signing_up ? "new-password" : "current-password"}
                minLength={signing_up ? MIN_PASSWORD_LENGTH : undefined}
                required
                className={styles.input}
              />

              {signing_up && (
                <>
                  <label htmlFor={confirm_id}>Confirm :</label>
                  <input
                    id={confirm_id}
                    name="confirm"
                    type="password"
                    placeholder="confirm password"
                    autoComplete="new-password"
                    required
                    className={styles.input}
                  />
                </>
              )}
            </div>

            <button type="submit" className={styles.submit} disabled={pending !== null}>
              {signing_up
                ? pending === "password" ? "Creating account..." : "Create account"
                : pending === "password" ? "Logging in..." : "Log in"}
            </button>
          </form>

          <p className={styles.text}>
            {signing_up ? "Already have an account? : " : "New here? : "}
            <button
              type="button"
              className={styles.link}
              onClick={() => switch_mode(signing_up ? "login" : "signup")}
              disabled={pending !== null}
            >
              {signing_up ? "Log in" : "Create an account"}
            </button>
          </p>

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
      )}
    </Modal>
  );
}
