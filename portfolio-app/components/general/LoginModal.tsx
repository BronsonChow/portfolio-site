"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import GoogleButton from "@/components/general/GoogleButton";
import Modal from "@/components/general/Modal";
import { create_browser_supabase } from "@/lib/supabase/client";

const styles = {
  body: "flex flex-col items-center gap-login-modal-gap p-modal-padding text-center font-modal",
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

  useEffect(() => {
    const on_page_show = (event: PageTransitionEvent) => {
      if (event.persisted) set_redirecting(false);
    };
    window.addEventListener("pageshow", on_page_show);
    return () => window.removeEventListener("pageshow", on_page_show);
  }, []);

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
        close_login_modal();
      }}
    >
      <div className={styles.body}>
        {/* <p className={styles.text}>Sign in with Google.</p> */}

        {message && (
          <p className={styles.error} role="alert">
            {message}
          </p>
        )}

        <GoogleButton
          variant="full"
          label="Sign in with Google"
          onClick={sign_in_with_google}
          disabled={redirecting}
          autoFocus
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
