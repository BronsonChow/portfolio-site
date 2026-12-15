"use client";

import { useEffect, useId, useRef, useState, type SubmitEvent } from "react";
import { useSearchParams } from "next/navigation";
import type { AuthError } from "@supabase/supabase-js";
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
  text: "text-login-text text-muted-foreground [overflow-wrap:anywhere]",
  link: "noto-menu-link text-login-link text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60",
  error: "text-delete",
};

const error_messages: Record<string, string> = {
  cancelled: "Sign-in was cancelled",
  failed: "Uh oh! Sign-in failed",
  username: "Usernames don't work yet",
  signup_failed: "Uh oh! Sign-up failed",
  forgot_failed: "Uh oh! Couldn't send the link",
  reset_failed: "Uh oh! Couldn't save your password",
  reset_link_failed: "That link didn't work. Please ask for a new one",
  password_mismatch: "Passwords don't match",
  link_expired: "That link expired or was already used",
  log_in: "Please log in to continue",

  // Supabase error codes
  invalid_credentials: "Wrong email or password",
  email_not_confirmed: "Please confirm your email first",
  over_request_rate_limit: `Too many attempts. Please try again in 5 minutes`,
  over_email_send_rate_limit: "Too many emails sent. Please try again in 2 hours",
  email_address_invalid: "That email address doesn't work",
  email_address_not_authorized: "Can't send email to that address yet. Try Google instead",
  same_password: "You didn't forget; that's already your password",
  weak_password: "Password must be at least 8 characters",
};

const titles = {
  login: "Log In",
  signup: "Create Account",
  forgot: "Forgot Password",
  reset: "New Password",
  check_email: "Check Your Email",
  check_reset: "Check Your Email",
  reset_done: "Password Saved",
};

type Mode = keyof typeof titles;
type FormMode = "login" | "signup" | "forgot" | "reset";

const submit_labels: Record<FormMode, { idle: string; pending: string; failed: string }> = {
  login: { idle: "Log in", pending: "Logging in...", failed: "failed" },
  signup: { idle: "Create account", pending: "Creating account...", failed: "signup_failed" },
  forgot: { idle: "Send reset link", pending: "Sending...", failed: "forgot_failed" },
  reset: { idle: "Save password", pending: "Saving...", failed: "reset_failed" },
};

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

function callback_url(flow?: "signup" | "recovery") {
  const url = new URL("/auth/callback", window.location.origin);
  url.searchParams.set("next", current_path());
  if (flow) url.searchParams.set("flow", flow);
  return url.toString();
}

export default function LoginModal() {
  const search_params = useSearchParams();
  const open = search_params.has("login");
  const linked_mode = search_params.get("login");
  const [chosen_mode, set_mode] = useState<Mode | null>(null);
  const mode: Mode = chosen_mode ?? (linked_mode === "forgot" || linked_mode === "reset" ? linked_mode : "login");
  const [sent_to, set_sent_to] = useState("");
  const [pending, set_pending] = useState<"form" | "google" | null>(null);
  const [sign_in_error, set_sign_in_error] = useState<string | null>(null);
  const error_code = sign_in_error ?? search_params.get("error");
  const attempt = useRef(0);
  const form_ref = useRef<HTMLFormElement>(null);
  const first_field_ref = useRef<HTMLInputElement>(null);
  const username_id = useId();
  const password_id = useId();
  const confirm_id = useId();
  const signing_up = mode === "signup";
  const new_password = signing_up || mode === "reset";

  useEffect(() => {
    const on_page_show = (event: PageTransitionEvent) => {
      if (event.persisted) set_pending(null);
    };
    window.addEventListener("pageshow", on_page_show);
    return () => window.removeEventListener("pageshow", on_page_show);
  }, []);

  useEffect(() => {
    if (open) first_field_ref.current?.focus();
  }, [open, mode]);

  const switch_mode = (next: Mode, error: string | null = null) => {
    set_mode(next);
    set_sign_in_error(error);
    open_login_modal();
  };

  const send = async (form_mode: FormMode, email: string, password: string): Promise<{ error: AuthError | null; next?: Mode }> => {
    const { auth } = create_browser_supabase();

    switch (form_mode) {
      case "login":
        return auth.signInWithPassword({ email, password });
      case "signup": {
        const { data, error } = await auth.signUp({ email, password, options: { emailRedirectTo: callback_url("signup") } });
        return { error, next: data.session ? undefined : "check_email" };
      }
      case "forgot": {
        const { error } = await auth.resetPasswordForEmail(email, { redirectTo: callback_url("recovery") });
        return { error, next: "check_reset" };
      }
      case "reset": {
        const { error } = await auth.updateUser({ password });
        return { error, next: "reset_done" };
      }
    }
  };

  const submit = async (event: SubmitEvent<HTMLFormElement>, form_mode: FormMode) => {
    event.preventDefault();
    if (pending) return;

    const data = new FormData(event.currentTarget);
    const email = String(data.get("username") ?? "").trim();
    const password = String(data.get("password"));

    // TODO: look up the email for a username (step 4)
    if (form_mode === "login" && !email.includes("@")) {
      set_sign_in_error("username");
      return;
    }
    if (new_password && password !== data.get("confirm")) {
      set_sign_in_error("password_mismatch");
      return;
    }

    const current_attempt = ++attempt.current;
    set_pending("form");
    set_sign_in_error(null);

    const { error, next } = await send(form_mode, email, password);
    if (attempt.current !== current_attempt) return;

    set_pending(null);
    if (error?.name === "AuthSessionMissingError") {
      switch_mode("forgot", "link_expired");
    } else if (error) {
      set_sign_in_error(error.code && error.code in error_messages ? error.code : submit_labels[form_mode].failed);
    } else if (next) {
      set_sent_to(email);
      switch_mode(next);
    } else {
      close_login_modal();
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
        set_mode(null);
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
      ) : mode === "check_reset" ? (
        <div className={styles.body}>
          <p role="status" className={styles.text}>
            If {sent_to} has an account, we sent it a link to pick a new password.
          </p>
          <p className={styles.text}>No email? Check your spam folder.</p>
          <button type="button" className={styles.link} onClick={() => switch_mode("login")} autoFocus>
            Back to log in
          </button>
        </div>
      ) : mode === "reset_done" ? (
        <div className={styles.body}>
          <p role="status" className={styles.text}>Your new password is saved, and you&apos;re logged in.</p>
          <button type="button" className={styles.link} onClick={close_login_modal} autoFocus>
            Done
          </button>
        </div>
      ) : (
        <div className={styles.body}>
          {message && (
            <p className={error_code === "log_in" ? styles.text : styles.error} role="alert">
              {message}
            </p>
          )}

          <form ref={form_ref} className={styles.form} onSubmit={(event) => submit(event, mode)}>
            <div className={styles.fields}>
              {mode !== "reset" && (
                <>
                  <label htmlFor={username_id}>{mode === "login" ? "Username :" : "Email :"}</label>
                  <input
                    ref={first_field_ref}
                    id={username_id}
                    name="username"
                    type={mode === "login" ? "text" : "email"}
                    placeholder={mode === "login" ? "email or username" : "email"}
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    className={styles.input}
                  />
                </>
              )}

              {mode !== "forgot" && (
                <>
                  <label htmlFor={password_id}>Password :</label>
                  <input
                    ref={mode === "reset" ? first_field_ref : undefined}
                    id={password_id}
                    name="password"
                    type="password"
                    placeholder={mode === "reset" ? "new password" : "password"}
                    autoComplete={new_password ? "new-password" : "current-password"}
                    minLength={new_password ? MIN_PASSWORD_LENGTH : undefined}
                    required
                    className={styles.input}
                  />
                </>
              )}

              {new_password && (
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
              {pending === "form" ? submit_labels[mode].pending : submit_labels[mode].idle}
            </button>
          </form>

          {mode === "login" && (
            <button type="button" className={styles.link} onClick={() => switch_mode("forgot")} disabled={pending !== null}>
              Forgot password?
            </button>
          )}

          {mode === "forgot" && (
            <button type="button" className={styles.link} onClick={() => switch_mode("login")} disabled={pending !== null}>
              Back to log in
            </button>
          )}

          {(mode === "login" || mode === "signup") && (
            <>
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
            </>
          )}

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
