import express from "express";
import mongoose from "mongoose";
import { rateLimit } from "express-rate-limit";
import { createCache } from "./stats-cache.mjs";
import { sources } from "./sources.mjs";
import baseline from "./initial.json" with { type: "json" };
import { createServer } from "node:http";

export async function start({ development = false } = {}) {
  const app = express();
  const Message = mongoose.model(
    "Message",
    new mongoose.Schema(
      { name: String, email: String, message: String },
      { timestamps: true },
    ),
  );
  if (process.env.MONGODB_URI)
    mongoose
      .connect(process.env.MONGODB_URI)
      .catch(() => console.error("Database unavailable"));
  const stats = await createCache(sources, baseline);
  void stats();
  setInterval(stats, 60_000).unref();
  app.get("/api/stats", async (_req, res) => {
    res.set("Cache-Control", "no-store").json(await stats());
  });
  app.post(
    "/api/contact",
    rateLimit({ windowMs: 600000, limit: 6 }),
    express.json({ limit: "12kb" }),
    async (req, res) => {
      const { name, email, message } = req.body || {};
      if (
        ![name, email, message].every(
          (s) => typeof s === "string" && s.trim(),
        ) ||
        name.length > 100 ||
        email.length > 254 ||
        message.length > 2500 ||
        !/^\S+@\S+\.\S+$/.test(email)
      )
        return res.sendStatus(400);
      if (mongoose.connection.readyState !== 1) return res.sendStatus(503);
      try {
        await Message.create({ name, email, message });
        res.sendStatus(201);
      } catch {
        res.sendStatus(503);
      }
    },
  );
  const server = createServer(app);
  if (development) {
    // Keep API requests and React on one local origin. Ignore the profile cache.
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server },
        watch: { ignored: ["**/.cache/**"] },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }
  const port = development ? 5173 : Number(process.env.PORT || 4173);
  server.on("error", (err) => {
    if (err.code === "EADDRINUSE")
      console.error(
        "Port " +
          port +
          " is already in use. Stop the previous server and try again.",
      );
    else console.error(err);
    process.exit(1);
  });
  server.listen(port, development ? "127.0.0.1" : "0.0.0.0", () => {
    console.log("Portfolio ready at http://127.0.0.1:" + server.address().port);
  });
}
