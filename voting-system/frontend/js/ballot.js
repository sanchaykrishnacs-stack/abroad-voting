renderNav("navBar");
Session.requireLogin();

const ctx = JSON.parse(localStorage.getItem("dvs_vote_context") || "null");
if (!ctx) window.location.href = "vote-select.html";

let selectedPartyId = null;
let selectedPartyName = null;

document.getElementById("breadcrumb").innerHTML =
  `<b>${ctx.village}</b>, ${ctx.taluk}, ${ctx.district}, ${ctx.state}`;

(async function init() {
  try {
    const statusRes = await apiFetch(`/vote/status?electionId=${ctx.electionId}`);
    if (statusRes.hasVoted) {
      document.getElementById("alreadyVotedView").classList.remove("hidden");
      return;
    }

    const [{ parties }, turnout] = await Promise.all([
      apiFetch(`/elections/${ctx.electionId}/parties`),
      apiFetch(`/elections/${ctx.electionId}/turnout`),
    ]);

    document.getElementById("ballotView").classList.remove("hidden");
    document.getElementById("turnoutText").textContent =
      `${turnout.turnoutPercentage}% of registered voters in this constituency's election have voted so far.`;
    document.getElementById("turnoutFill").style.width = turnout.turnoutPercentage + "%";

    const list = document.getElementById("partyList");
    list.innerHTML = parties
      .map(
        (p) => `
        <label class="party-option ${p.isNota ? "nota" : ""}" data-id="${p.id}" data-name="${p.name}">
          <span class="symbol">${p.isNota ? "NOTA" : p.symbol}</span>
          <span>${p.name}</span>
          <input type="radio" name="party" value="${p.id}" />
        </label>`
      )
      .join("");

    list.querySelectorAll(".party-option").forEach((el) => {
      el.addEventListener("click", () => {
        list.querySelectorAll(".party-option").forEach((o) => o.classList.remove("selected"));
        el.classList.add("selected");
        el.querySelector("input").checked = true;
        selectedPartyId = el.dataset.id;
        selectedPartyName = el.dataset.name;
        document.getElementById("reviewBtn").disabled = false;
      });
    });
  } catch (e) {
    document.getElementById("ballotError").textContent = e.message;
    document.getElementById("ballotError").classList.remove("hidden");
  }
})();

document.getElementById("reviewBtn").addEventListener("click", () => {
  if (!selectedPartyId) return;
  document.getElementById("confirmPartyName").textContent = selectedPartyName;
  document.getElementById("confirmModal").classList.remove("hidden");
});

document.getElementById("cancelConfirm").addEventListener("click", () => {
  document.getElementById("confirmModal").classList.add("hidden");
});

document.getElementById("finalConfirm").addEventListener("click", async () => {
  const btn = document.getElementById("finalConfirm");
  const errEl = document.getElementById("confirmError");
  errEl.classList.add("hidden");
  btn.disabled = true;
  btn.textContent = "Recording your vote...";
  try {
    const res = await apiFetch("/vote", {
      method: "POST",
      body: JSON.stringify({ electionId: ctx.electionId, partyId: selectedPartyId }),
    });
    localStorage.setItem("dvs_last_receipt", JSON.stringify(res.receipt));
    localStorage.removeItem("dvs_vote_context");
    window.location.href = "success.html";
  } catch (e) {
    errEl.textContent = e.message;
    errEl.classList.remove("hidden");
    if (e.status === 409) {
      setTimeout(() => (window.location.href = "dashboard.html"), 1800);
    }
  } finally {
    btn.disabled = false;
    btn.textContent = "Confirm Vote";
  }
});
