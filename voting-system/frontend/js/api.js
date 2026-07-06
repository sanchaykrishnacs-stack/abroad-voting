// api.js - shared helper for all pages
const API_BASE = "/api";

const Session = {
  get token() { return localStorage.getItem("dvs_token"); },
  set token(v) { localStorage.setItem("dvs_token", v); },
  get voter() {
    try { return JSON.parse(localStorage.getItem("dvs_voter") || "null"); } catch { return null; }
  },
  set voter(v) { localStorage.setItem("dvs_voter", JSON.stringify(v)); },
  clear() {
    localStorage.removeItem("dvs_token");
    localStorage.removeItem("dvs_voter");
    localStorage.removeItem("dvs_vote_context");
  },
  requireLogin() {
    if (!this.token) window.location.href = "index.html";
  },
};

async function apiFetch(path, options = {}) {
  const headers = Object.assign({ "Content-Type": "application/json" }, options.headers || {});
  if (Session.token) headers.Authorization = `Bearer ${Session.token}`;
  const res = await fetch(API_BASE + path, { ...options, headers });
  let body = null;
  try { body = await res.json(); } catch { /* no body */ }
  if (!res.ok) {
    const err = new Error((body && body.error) || `Request failed (${res.status})`);
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body;
}

function setActiveNav() {
  const page = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("nav.main-nav a").forEach((a) => {
    if (a.getAttribute("href") === page) a.classList.add("active");
  });
}

function renderNav(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const loggedIn = !!Session.token;
  el.innerHTML = `
    <div class="brand"><span class="mark"></span> Bharat Digital Vote</div>
    <nav class="main-nav">
      ${loggedIn ? `
        <a href="dashboard.html">Dashboard</a>
        <a href="vote-select.html">Vote</a>
        <a href="help.html">Help</a>
        <a href="contact.html">Contact Us</a>
        <button class="linklike" id="logoutBtn">Logout</button>
      ` : `
        <a href="help.html">Help</a>
        <a href="contact.html">Contact Us</a>
      `}
    </nav>
  `;
  setActiveNav();
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      Session.clear();
      window.location.href = "index.html";
    });
  }
}

function fmtDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}
