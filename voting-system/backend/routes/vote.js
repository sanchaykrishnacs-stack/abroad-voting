const express = require("express");
const db = require("../db");
const { requireAuth } = require("./auth");
const { statusOf } = require("./elections");

const router = express.Router();

// GET /api/vote/status?electionId=
router.get("/status", requireAuth, (req, res) => {
  const electionId = Number(req.query.electionId);
  const hasVoted = db.raw.participation.some(
    (p) => p.voterId === req.voter.id && p.electionId === electionId
  );
  res.json({ hasVoted });
});

// POST /api/vote  { electionId, partyId, state, district, taluk, village }
// - Enforces one vote per voter per election.
// - Enforces the election is currently ongoing (matches the single-day
//   voting window set by the Election Commission for that state).
// - Keeps ballot secrecy: the "who voted" record (participation) and the
//   "what was voted" record (votes) are stored in two separate tables with
//   no link between them, mirroring real EVM design.
router.post("/", requireAuth, (req, res) => {
  const voter = req.voter;
  const { electionId, partyId } = req.body;
  const election = db.raw.elections.find((e) => e.id === Number(electionId));
  if (!election) return res.status(404).json({ error: "Election not found." });

  if (statusOf(election) !== "ongoing") {
    return res.status(400).json({
      error:
        statusOf(election) === "upcoming"
          ? "Voting has not opened yet for this election."
          : "Voting has closed for this election.",
    });
  }

  const alreadyVoted = db.raw.participation.some(
    (p) => p.voterId === voter.id && p.electionId === election.id
  );
  if (alreadyVoted) {
    return res.status(409).json({ error: "You have already completed your voting for this election." });
  }

  const party = db.raw.parties.find((p) => p.id === Number(partyId) && p.electionId === election.id);
  if (!party) return res.status(400).json({ error: "Invalid ballot selection." });

  db.raw.participation.push({ voterId: voter.id, electionId: election.id, votedAt: new Date().toISOString() });
  db.raw.votes.push({
    id: db.nextId(db.raw.votes),
    electionId: election.id,
    partyId: party.id,
    isNota: !!party.isNota,
    castAt: new Date().toISOString(),
  });
  db.persist();

  res.json({
    success: true,
    message: "You have successfully completed your voting.",
    receipt: {
      election: election.title,
      votedAt: new Date().toISOString(),
    },
  });
});

module.exports = router;
