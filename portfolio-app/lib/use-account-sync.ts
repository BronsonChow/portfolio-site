// Syncs something to the user's account on sign in, shortly after each change, and before signing out.

import { useEffect, useRef } from "react";

const SAVE_DELAY_MS = 1500;
const SIGN_OUT_WAIT_MS = 3000;

type Sync = (user_id: string) => Promise<void>;

// One sync at a time across every tab, so nothing is sent twice. A failed one is retried on the next change or visit.
async function run_sync(name: string, user_id: string, sync: Sync) {
  try {
    // Browsers only have locks on https and localhost
    if (navigator.locks) await navigator.locks.request(`${name}-sync`, () => sync(user_id));
    else await sync(user_id);
  } catch {}
}

export function useAccountSync(name: string, user_id: string, sync: Sync) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    run_sync(name, user_id, sync);
    return () => clearTimeout(timer.current);
  }, [name, user_id, sync]);

  return {
    sync_soon: () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => run_sync(name, user_id, sync), SAVE_DELAY_MS);
    },
    sync_now: async () => {
      clearTimeout(timer.current);
      await Promise.race([run_sync(name, user_id, sync), new Promise((resolve) => setTimeout(resolve, SIGN_OUT_WAIT_MS))]);
    },
  };
}
