// db.js
// -----------------------------------------------------------------------
// A tiny, dependency-free "database" backed by a single JSON file on disk.
// This is intentionally simple so the whole project runs with nothing but
// `npm install` (no native compilers, no external DB server needed).
// For a real production system you would swap this file for Postgres /
// MySQL and add proper transactions, but the shape of the data below
// mirrors a realistic relational schema so porting it later is easy.
// -----------------------------------------------------------------------
const fs = require("fs");
const path = require("path");

const DB_FILE = path.join(__dirname, "data", "db.json");

function defaultData() {
  return {
    voters: [],       // { id, name, mobile, aadhar, voterId, state, district, taluk, village, otp, otpExpiresAt, createdAt }
    sessions: [],      // { token, voterId, createdAt, expiresAt }
    elections: [],     // { id, state, title, startDate, endDate }
    parties: [],       // { id, electionId, name, symbol }
    participation: [], // { voterId, electionId, votedAt }  <-- proves "this voter has voted", NEVER linked to a party
    votes: [],         // { id, electionId, partyId, isNota, castAt } <-- anonymous tally, NEVER linked to a voter
    locations: {}      // { state: { district: { taluk: [village, ...] } } }
  };
}

function load() {
  if (!fs.existsSync(DB_FILE)) {
    save(defaultData());
  }
  return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
}

function save(data) {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

let data = load();

function nextId(collection) {
  return collection.length ? Math.max(...collection.map((r) => r.id)) + 1 : 1;
}

module.exports = {
  get raw() {
    return data;
  },
  reload() {
    data = load();
    return data;
  },
  persist() {
    save(data);
  },
  nextId,
};
