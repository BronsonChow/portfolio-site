import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { create_browser_supabase } from "./client";

type UserState = { user: User | null; loading: boolean };

export function useUser(): UserState {
  const [state, set_state] = useState<UserState>({ user: null, loading: true });

  useEffect(() => {
    const { data } = create_browser_supabase().auth.onAuthStateChange((_event, session) => {
      set_state({ user: session?.user ?? null, loading: false });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return state;
}
