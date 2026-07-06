const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const db = require("./db");
const { router: authRouter } = require("./routes/auth");
const { router: electionsRouter } = require("./routes/elections");
const voterRouter = require("./routes/voter");
const voteRouter = require("./routes/vote");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// First run: seed demo data if the store is empty.
if (!db.raw.elections.length) {
  console.log("No election data found - running seed script...");
  require("./seed");
  db.reload();
}

app.use("/api/auth", authRouter);
app.use("/api/elections", electionsRouter);
app.use("/api/voter", voterRouter);
app.use("/api/vote", voteRouter);

app.get("/api/health", (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// Serve the plain HTML/CSS/JS frontend
const frontendDir = path.join(__dirname, "..", "frontend");
app.use(express.static(frontendDir));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  const indexPath = path.join(frontendDir, "index.html");
  if (fs.existsSync(indexPath)) return res.sendFile(indexPath);
  next();
});

app.listen(PORT, () => {
  console.log(`Digital Voting System backend running at http://localhost:${PORT}`);
});
