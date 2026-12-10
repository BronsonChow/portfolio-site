// middleware/rate-limit.ts: bouncers that count requests and turn away anyone sending too many.
//
// Vercel runs several copies of the API at once, and they share no memory, so counting in a
// variable here would let a caller get N times the limit. The counts live in Supabase instead
// (rate_limits table and rate_limit_hit function, db/limits.sql), where every copy sees them.
//
// Windows are fixed: with 60 seconds, the count starts again on each whole minute.

import type { NextFunction, Request, Response } from "express";
import { supabase } from "../data/supabase.js";

type Limit = {
  name: string; // keeps each limit's counts apart, e.g. "read" and "write"
  max: number; // requests allowed per window
  windowSeconds: number;
  keyOf: (req: Request) => string; // who is being counted: an IP address or a user id
};

// The caller's IP address.
// On Vercel, x-real-ip is filled in by Vercel itself from the connection, so a caller can't fake it.
// On your laptop (started by server.js) there is no Vercel in front, so use the connection directly,
// because there a caller COULD send any x-real-ip they like.
function clientIp(req: Request) {
  const onLaptop = req.app.locals.startedBy === "server.js";
  const fromVercel = onLaptop ? undefined : req.headers["x-real-ip"];
  return (typeof fromVercel === "string" && fromVercel) || req.socket.remoteAddress || "unknown";
}

function rateLimit({ name, max, windowSeconds, keyOf }: Limit) {
  return async (req: Request, res: Response, next: NextFunction) => {
    // Sample-data mode has no Supabase to count in. It only runs on your laptop, so let it through.
    if (!supabase) return next();

    const { data: hits, error } = await supabase.rpc("rate_limit_hit", {
      p_key: `${name}:${keyOf(req)}`,
      p_window_seconds: windowSeconds,
    });

    // If counting fails (Supabase down, or db/limits.sql not run yet), let the request through
    // rather than turn everyone away. The log says why, so it can be fixed.
    if (error) {
      console.error(`[rate-limit] ${name}: could not count, letting the request through: ${error.message}`);
      return next();
    }

    if (hits > max) {
      const secondsLeft = windowSeconds - (Math.floor(Date.now() / 1000) % windowSeconds);
      res.set("Retry-After", String(secondsLeft)); // tells well-behaved clients when to try again
      return res.status(429).json({ error: `Too many requests. Try again in ${secondsLeft} seconds.` });
    }

    next();
  };
}

// Every /api/units and /api/sheets request, per IP address.
// Generous on purpose: adding one unit from the sheet list makes 7 requests, and a whole class
// on school Wi-Fi can share one IP. This is here to stop floods, not normal use.
export const limitReads = rateLimit({ name: "read:ip", max: 500, windowSeconds: 60, keyOf: clientIp });

// Creating, changing and deleting units, per logged-in user. Goes after requireAuth, which sets req.user.
export const limitWrites = rateLimit({ name: "write:user", max: 50, windowSeconds: 60, keyOf: (req) => req.user!.id });
