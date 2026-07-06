const express = require("express");
const crypto = require("crypto");
const db = require("../db");

const router = express.Router();

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

function findVoterByIdentifier(identifier) {
  const data = db.raw;
  const clean = String(identifier || "").trim();
  return data.voters.find(
    (v) => v.mobile === clean || v.aadhar === clean || v.voterId.toLowerCase() === clean.toLowerCase()
  );
}

// POST /api/auth/send-otp  { identifier }
// identifier can be mobile number, Aadhaar number, or Voter ID.
router.post("/send-otp", (req, res) => {
  const { identifier } = req.body;
  if (!identifier || String(identifier).trim().length < 4) {
    return res.status(400).json({ error: "Please enter a valid mobile number, Aadhaar number, or Voter ID." });
  }

  const voter = findVoterByIdentifier(identifier);
  if (!voter) {
    return res.status(404).json({
      error: "No voter record found for this ID. Please check your entry, or contact your local election office.",
    });
  }

  const otp = String(crypto.randomInt(100000, 999999));
  voter.otp = otp;
  voter.otpExpiresAt = Date.now() + OTP_TTL_MS;
  db.persist();

  // DEMO MODE NOTICE:
  // A real deployment would send this OTP via an SMS gateway to voter.mobile
  // and would NEVER return it in the API response. Since this project has no
  // SMS provider configured, we return it here so you can test the login
  // flow end-to-end. Remove `otp` from this response before any real use.
  return res.json({
    success: true,
    message: `OTP sent to the mobile number registered for this voter (ending ${voter.mobile.slice(-4)}).`,
    demoOtp: otp,
  });
});

// POST /api/auth/verify-otp { identifier, otp }
router.post("/verify-otp", (req, res) => {
  const { identifier, otp } = req.body;
  const voter = findVoterByIdentifier(identifier);
  if (!voter) {
    return res.status(404).json({ error: "Voter record not found." });
  }
  if (!voter.otp || !voter.otpExpiresAt || Date.now() > voter.otpExpiresAt) {
    return res.status(400).json({ error: "OTP expired. Please request a new one." });
  }
  if (String(otp).trim() !== voter.otp) {
    return res.status(400).json({ error: "Incorrect OTP. Please try again." });
  }

  // OTP consumed - clear it so it can't be reused
  voter.otp = null;
  voter.otpExpiresAt = null;

  const token = crypto.randomBytes(24).toString("hex");
  db.raw.sessions.push({
    token,
    voterId: voter.id,
    createdAt: Date.now(),
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  db.persist();

  return res.json({
    success: true,
    token,
    voter: {
      id: voter.id,
      name: voter.name,
      voterId: voter.voterId,
      state: voter.state,
      district: voter.district,
      taluk: voter.taluk,
      village: voter.village,
    },
  });
});

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.replace("Bearer ", "").trim();
  const session = db.raw.sessions.find((s) => s.token === token);
  if (!session || Date.now() > session.expiresAt) {
    return res.status(401).json({ error: "Session expired. Please log in again." });
  }
  const voter = db.raw.voters.find((v) => v.id === session.voterId);
  if (!voter) {
    return res.status(401).json({ error: "Voter not found." });
  }
  req.voter = voter;
  next();
}

module.exports = { router, requireAuth };
