// middleware/errors.js: the last two stops in app.js.

// Nothing matched the URL.
export function notFound(req, res) {
  res.status(404).json({ error: `Nothing at ${req.method} ${req.originalUrl}` });
}

// Something threw: a database error, a bug, or bad JSON in the request body.
// Express knows this is an error handler because it has FOUR parameters.
export function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "The request body is not valid JSON" });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: `The request body is too big. The limit is ${Math.round(err.limit / 1024)} KB.` });
  }
  // The user_data table's own size check (about 1 MB).
  if (err.message?.includes("user_data_size")) {
    return res.status(413).json({ error: "Too much data to save. The limit is 1 MB." });
  }
  // The database refused a new unit: the user already has the most allowed (db/limits.sql).
  // Its message already says so in plain words, e.g. "You can have at most 500 units. ..."
  if (err.code === "UL001") {
    return res.status(403).json({ error: err.message });
  }
  console.error("[error]", err.message ?? err);
  res.status(500).json({ error: "Something went wrong on the server. Check the logs." });
}
