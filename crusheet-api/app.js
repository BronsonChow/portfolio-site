// app.js: BUILDS the API and hands it over. It never calls listen().
//
// On your laptop, server.js imports this file and calls listen().
// On Vercel, Vercel imports this file itself (it looks for app.js with
// `export default app`) and sends each request to it. server.js never runs there.

import express from "express";
import cors from "cors";
import { config } from "./config/env.js";
import { logger } from "./middleware/logger.js";
import { notFound, errorHandler } from "./middleware/errors.js";
import { limitReads } from "./middleware/rate-limit.js";
import unitsRouter from "./routes/units.js";
import sheetsRouter from "./routes/sheets.js";
import userDataRouter from "./routes/user-data.js";

const app = express();

// 1. Log every request (first, so we also see the OPTIONS requests cors() answers).
app.use(logger);

// 2. CORS: the guest list of websites allowed to read our responses in a browser.
//    The list comes from the CORS_ORIGINS environment variable.
app.use(cors({ origin: config.corsOrigins }));

// 3. Turn JSON request bodies into req.body.
//    Saved user data can be up to 1 MB (the user_data table's own limit). Everything else keeps the 100 KB default.
app.use("/api/user-data", express.json({ limit: "1mb" }));
app.use(express.json());

// 4. Routes.
app.get("/", (req, res) => {
  res.json({ name: "Crusade Sheet API", tryThese: ["/api/health", "/api/units", "/api/sheets/units"] });
});

// The health check. Open it first after EVERY deploy.
// It shows settings, never secrets.
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    // server.js leaves a note on the app before it calls listen().
    // No note means nobody ran server.js, which means we are on Vercel.
    runningOn: req.app.locals.startedBy === "server.js" ? "your laptop" : "vercel",
    database: config.useSupabase ? "supabase" : "sample units (no Supabase keys found)",
    corsOrigins: config.corsOrigins,
    time: new Date().toISOString(),
  });
});

// limitReads counts every request per IP address (middleware/rate-limit.ts).
// It runs after cors(), so a 429 still carries the CORS headers and the browser can read it.
// / and /api/health are left out: they never touch the database.
app.use("/api/units", limitReads, unitsRouter);
app.use("/api/sheets", limitReads, sheetsRouter);
app.use("/api/user-data", limitReads, userDataRouter);

// 5. Nothing matched.
app.use(notFound);

// 6. Something threw.
app.use(errorHandler);

export default app;
