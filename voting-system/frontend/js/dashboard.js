renderNav("navBar");
Session.requireLogin();

(async function init() {
  try {
    const data = await apiFetch("/voter/me");
    const v = data.voter;
    document.getElementById("welcomeHeading").textContent = `Welcome, ${v.name}`;
    document.getElementById("voterMeta").textContent = `Voter ID: ${v.voterId}`;
    document.getElementById("homeConstituency").textContent =
      `${v.village}, ${v.taluk}, ${v.district}, ${v.state}`;

    const list = document.getElementById("electionsList");
    if (!data.elections.length) {
      list.innerHTML = `<p class="lede">No elections are scheduled at this time.</p>`;
      return;
    }
    list.innerHTML = data.elections
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .map((e) => {
        let chip = `<span class="chip ${e.status}">${e.status}</span>`;
        if (e.hasVoted) chip += ` <span class="chip voted">Voted</span>`;
        const cta = e.isHomeState
          ? `<a href="vote-select.html" class="btn secondary" style="text-decoration:none;">Go to ballot</a>`
          : "";
        return `
          <div class="election-row">
            <div>
              <div><b>${e.title}</b> ${e.isHomeState ? "" : `<span class="meta">(${e.state})</span>`}</div>
              <div class="meta">${fmtDate(e.startDate)}${e.startDate !== e.endDate ? " – " + fmtDate(e.endDate) : ""}</div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">${chip} ${cta}</div>
          </div>`;
      })
      .join("");
  } catch (e) {
    if (e.status === 401) {
      Session.clear();
      window.location.href = "index.html";
    }
  }
})();
