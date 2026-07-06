// seed.js
// Populates data/db.json with demo elections, fictional parties, and a
// sample state -> district -> taluk -> village location tree.
//
// NOTE ON PARTY NAMES: this is a demo/college project, so all party names
// and symbols below are entirely fictional and invented for this app.
// They do not represent any real political party.
const db = require("./db");

const data = db.raw;

data.elections = [];
data.parties = [];
data.locations = {};
data.participation = [];
data.votes = [];

function addElection({ state, title, startDate, endDate, registeredVoters }, partyNames) {
  const election = {
    id: db.nextId(data.elections),
    state,
    title,
    startDate,
    endDate,
    registeredVoters,
  };
  data.elections.push(election);

  const symbols = ["\u25B2", "\u25CF", "\u25C6", "\u25A0", "\u2605"]; // triangle, circle, diamond, square, star
  partyNames.forEach((name, i) => {
    data.parties.push({
      id: db.nextId(data.parties),
      electionId: election.id,
      name,
      symbol: symbols[i % symbols.length],
      isNota: false,
    });
  });
  // Every election gets a NOTA option
  data.parties.push({
    id: db.nextId(data.parties),
    electionId: election.id,
    name: "None Of The Above",
    symbol: "NOTA",
    isNota: true,
  });

  return election;
}

// Today, in this demo environment, is 2026-07-06.
addElection(
  {
    state: "Tamil Nadu",
    title: "Tamil Nadu Legislative Assembly Election 2026",
    startDate: "2026-07-06",
    endDate: "2026-07-06",
    registeredVoters: 500,
  },
  ["Unity Front", "Progress Alliance", "People's Voice Party", "Green Tomorrow Party"]
);

addElection(
  {
    state: "Kerala",
    title: "Kerala Legislative Assembly Election 2026",
    startDate: "2026-07-20",
    endDate: "2026-07-20",
    registeredVoters: 400,
  },
  ["Unity Front", "New Dawn Party", "Green Tomorrow Party"]
);

addElection(
  {
    state: "West Bengal",
    title: "West Bengal Legislative Assembly Election 2026",
    startDate: "2026-08-15",
    endDate: "2026-08-15",
    registeredVoters: 450,
  },
  ["Progress Alliance", "People's Voice Party", "New Dawn Party"]
);

addElection(
  {
    state: "Karnataka",
    title: "Karnataka Legislative Assembly Election 2026",
    startDate: "2026-02-10",
    endDate: "2026-02-10",
    registeredVoters: 350,
  },
  ["Unity Front", "Progress Alliance", "New Dawn Party"]
);

addElection(
  {
    state: "Maharashtra",
    title: "Maharashtra Legislative Assembly Election 2027",
    startDate: "2027-03-05",
    endDate: "2027-03-05",
    registeredVoters: 600,
  },
  ["Unity Front", "Progress Alliance", "People's Voice Party", "New Dawn Party"]
);

// Sample location tree. Villages are illustrative, not exhaustive.
data.locations = {
  "Tamil Nadu": {
    Chennai: { Egmore: ["Egmore Village A", "Egmore Village B"], Mylapore: ["Mylapore Village"] },
    Coimbatore: { "Coimbatore North": ["Kavundampalayam"], "Coimbatore South": ["Ondipudur"] },
  },
  Kerala: {
    Ernakulam: { Kochi: ["Fort Kochi", "Thoppumpady"] },
    Thiruvananthapuram: { Nemom: ["Kazhakuttom"] },
  },
  "West Bengal": {
    Kolkata: { "Kolkata North": ["Shyambazar"], "Kolkata South": ["Behala"] },
  },
  Karnataka: {
    "Bengaluru Urban": { "Bengaluru South": ["Jayanagar"], "Bengaluru North": ["Hebbal"] },
  },
  Maharashtra: {
    Mumbai: { Andheri: ["Andheri West Ward"] },
    Pune: { "Pune City": ["Kothrud"] },
  },
};

// A couple of pre-registered demo voters so testers can log in immediately
// without registering first. In a real system these would come from the
// official electoral roll, not be created on the fly.
data.voters = [
  {
    id: 1,
    name: "Arjun Menon",
    mobile: "9876543210",
    aadhar: "123456789012",
    voterId: "ABC1234567",
    state: "Tamil Nadu",
    district: "Chennai",
    taluk: "Egmore",
    village: "Egmore Village A",
    otp: null,
    otpExpiresAt: null,
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Priya Nair",
    mobile: "9876500001",
    aadhar: "987654321098",
    voterId: "XYZ7654321",
    state: "Kerala",
    district: "Ernakulam",
    taluk: "Kochi",
    village: "Fort Kochi",
    otp: null,
    otpExpiresAt: null,
    createdAt: new Date().toISOString(),
  },
];
data.sessions = [];

db.persist();
console.log("Seed complete:", {
  elections: data.elections.length,
  parties: data.parties.length,
  voters: data.voters.length,
});
