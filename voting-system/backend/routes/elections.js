const express = require("express");
const db = require("../db");

const router = express.Router();

// The demo's "today" - in a real deployment this would just be `new Date()`.
function today() {
  return new Date();
}

function statusOf(election) {
  const now = today();
  const start = new Date(election.startDate + "T00:00:00");
  const end = new Date(election.endDate + "T23:59:59");
  if (now < start) return "upcoming";
  if (now > end) return "completed";
  return "ongoing";
}

// GET /api/elections - all elections with computed status
router.get("/", (req, res) => {
  const list = db.raw.elections.map((e) => ({ ...e, status: statusOf(e) }));
  res.json({ elections: list });
});

// GET /api/elections/locations?state=&district=&taluk=
// Returns the next level of the state -> district -> taluk -> village tree.
router.get("/locations", (req, res) => {
  const { state, district, taluk } = req.query;
  const tree = db.raw.locations;

  if (!state) {
    return res.json({ level: "state", options: Object.keys(tree) });
  }
  if (!tree[state]) return res.status(404).json({ error: "Unknown state." });

  if (!district) {
    return res.json({ level: "district", options: Object.keys(tree[state]) });
  }
  if (!tree[state][district]) return res.status(404).json({ error: "Unknown district." });

  if (!taluk) {
    return res.json({ level: "taluk", options: Object.keys(tree[state][district]) });
  }
  if (!tree[state][district][taluk]) return res.status(404).json({ error: "Unknown taluk." });

  return res.json({ level: "village", options: tree[state][district][taluk] });
});

// GET /api/elections/:id/parties
router.get("/:id/parties", (req, res) => {
  const electionId = Number(req.params.id);
  const parties = db.raw.parties.filter((p) => p.electionId === electionId);
  if (!parties.length) return res.status(404).json({ error: "No ballot found for this election." });
  res.json({ parties });
});

// GET /api/elections/:id/turnout
// Returns ONLY participation percentage - never a per-party vote share,
// consistent with how the voter-facing dashboard is scoped in this app.
router.get("/:id/turnout", (req, res) => {
  const electionId = Number(req.params.id);
  const election = db.raw.elections.find((e) => e.id === electionId);
  if (!election) return res.status(404).json({ error: "Election not found." });

  const votedCount = db.raw.participation.filter((p) => p.electionId === electionId).length;
  const percentage = election.registeredVoters
    ? Math.min(100, Math.round((votedCount / election.registeredVoters) * 1000) / 10)
    : 0;

  res.json({ electionId, votedCount, registeredVoters: election.registeredVoters, turnoutPercentage: percentage });
});

module.exports = { router, statusOf };
