const express = require("express");
const db = require("../db");
const { requireAuth } = require("./auth");
const { statusOf } = require("./elections");

const router = express.Router();

// GET /api/voter/me - profile + per-election voting status for this voter
router.get("/me", requireAuth, (req, res) => {
  const voter = req.voter;
  const elections = db.raw.elections.map((e) => {
    const hasVoted = db.raw.participation.some((p) => p.voterId === voter.id && p.electionId === e.id);
    return {
      id: e.id,
      title: e.title,
      state: e.state,
      startDate: e.startDate,
      endDate: e.endDate,
      status: statusOf(e),
      hasVoted,
      isHomeState: e.state === voter.state,
    };
  });

  res.json({
    voter: {
      id: voter.id,
      name: voter.name,
      voterId: voter.voterId,
      state: voter.state,
      district: voter.district,
      taluk: voter.taluk,
      village: voter.village,
    },
    elections,
  });
});

module.exports = router;
