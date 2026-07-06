# Bharat Digital Vote — Digital Voting System (Prototype)

A working full-stack prototype for a remote/digital voting system aimed at
NRIs and personnel on election duty (armed forces, poll officials, etc.)
who cannot travel to India to vote in person.

**Stack:** Plain HTML/CSS/JS frontend + Node.js/Express backend, with a
lightweight JSON-file data store (no database server or native build tools
required — just `npm install` and go).

## 1. Run it

```bash
cd backend
npm install
npm start
```

Then open **http://localhost:4000** in your browser. The Express server
serves the frontend and the API from the same port, so there's nothing
else to configure.

On first run, `data/db.json` is auto-created and seeded with demo
elections, parties, and voters (see `backend/seed.js`). Delete
`backend/data/db.json` and restart any time to reset all data.

## 2. Demo accounts (pre-registered "voters")

| Name        | Mobile      | Aadhaar       | Voter ID   | State      |
|-------------|-------------|---------------|------------|------------|
| Arjun Menon | 9876543210  | 123456789012  | ABC1234567 | Tamil Nadu |
| Priya Nair  | 9876500001  | 987654321098  | XYZ7654321 | Kerala     |

Log in with any one of Mobile / Aadhaar / Voter ID for either voter above.

### About OTP in this demo
There is no SMS gateway wired up (that needs a paid provider like Twilio /
MSG91 and a live phone number). So this demo **returns the OTP directly in
the API response** and displays it on the login screen with a clearly
labeled "Demo mode" banner, purely so you can test the full flow yourself.
**Remove `demoOtp` from the `/api/auth/send-otp` response in
`backend/routes/auth.js` before this ever touches a real deployment**, and
wire that function up to a real SMS API instead.

## 3. What's implemented

- **Login** via Mobile Number, Aadhaar Number, or Voter ID + OTP (matches
  your spec item ii).
- **Dashboard** — profile, home constituency, list of elections happening
  across India with start/end dates and live status (`upcoming` /
  `ongoing` / `completed`), Help and Contact Us pages (items i, iv).
- **Location cascade** — State → District → Taluk → Village, backed by a
  sample location tree in `backend/seed.js` (item iii). Extend
  `data.locations` in that file with the real electoral roll geography.
- **Voting** — turnout percentage shown (voters who've voted, **not** any
  party's vote share), full party list plus a NOTA option, a mandatory
  "you can only vote once" notice, a final confirmation step, and a
  success message after casting (items v, vii).
- **One vote per voter per election**, enforced server-side — a repeat
  attempt returns HTTP 409 and the UI shows "You have already voted"
  (item vi).
- **Ballot secrecy by design**: the database keeps two separate tables —
  `participation` (proves *that* a voter voted) and `votes` (records
  *what* was voted, anonymously). Nothing links a specific voter row to a
  specific vote row, mirroring how real EVMs separate these two facts.

## 4. Project structure

```
voting-system/
  backend/
    server.js        Express app entrypoint, serves API + static frontend
    db.js             Tiny JSON-file data store
    seed.js            Demo data: elections, fictional parties, locations, voters
    routes/
      auth.js          OTP login/verify + session middleware
      elections.js     Election list, location cascade, parties, turnout
      voter.js         Voter profile + per-election status
      vote.js          Cast vote, check status, duplicate-vote protection
  frontend/
    index.html         Login (identifier + OTP)
    dashboard.html      Home dashboard
    vote-select.html    State/District/Taluk/Village picker
    ballot.html         Party list, NOTA, confirmation modal
    success.html        Post-vote confirmation
    help.html / contact.html
    css/style.css       Design tokens (Ashoka green / saffron / ink-navy,
                        with an "indelible ink" stamp as the signature
                        confirmation motif — a nod to the actual mark used
                        at Indian polling stations)
    js/                 One script per page + shared api.js helper
```

## 5. Notes on the fictional data

- **Party names are entirely invented** ("Unity Front", "Progress
  Alliance", etc.) — this keeps the demo apolitical. Swap in your own list
  per election in `seed.js`.
- **Location data is a small illustrative sample**, not the real electoral
  roll — replace `data.locations` in `seed.js` with real state → district
  → taluk → village data (e.g. from the Election Commission of India or
  your local roll) before using this for anything beyond a demo.
- Dates in `seed.js` are set relative to July 2026 to show all three
  statuses (`ongoing`, `upcoming`, `completed`) — adjust to match your
  real election calendar.

## 6. Before this could ever be a real production system

This is a teaching/demo prototype. A production e-voting system would
additionally need, at minimum: a real SMS/OTP provider, a proper database
with transactions and backups, identity verification against the actual
electoral roll, end-to-end vote encryption and a verifiable audit trail,
independent security audits, accessibility compliance, and legal/
regulatory sign-off from the Election Commission of India. Treat this
repo as a functional teaching example of the *workflow*, not as
production-ready election infrastructure.
