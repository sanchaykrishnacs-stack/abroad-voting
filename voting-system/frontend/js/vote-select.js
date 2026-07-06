renderNav("navBar");
Session.requireLogin();

const stateSelect = document.getElementById("stateSelect");
const districtSelect = document.getElementById("districtSelect");
const talukSelect = document.getElementById("talukSelect");
const villageSelect = document.getElementById("villageSelect");
const continueBtn = document.getElementById("continueBtn");
const electionInfo = document.getElementById("electionInfo");
const locError = document.getElementById("locError");

let matchedElection = null;

function fillSelect(select, options, placeholder) {
  select.innerHTML = `<option value="">${placeholder}</option>` + options.map((o) => `<option value="${o}">${o}</option>`).join("");
  select.disabled = options.length === 0;
}

function resetBelow(level) {
  if (level <= 1) fillSelect(districtSelect, [], "Select district");
  if (level <= 2) fillSelect(talukSelect, [], "Select taluk");
  if (level <= 3) fillSelect(villageSelect, [], "Select village");
  electionInfo.classList.add("hidden");
  continueBtn.disabled = true;
  matchedElection = null;
}

async function loadOptions(params) {
  const qs = new URLSearchParams(params).toString();
  return apiFetch("/elections/locations?" + qs);
}

(async function initStates() {
  const res = await loadOptions({});
  fillSelect(stateSelect, res.options, "Select state");
})();

stateSelect.addEventListener("change", async () => {
  resetBelow(1);
  if (!stateSelect.value) return;
  const res = await loadOptions({ state: stateSelect.value });
  fillSelect(districtSelect, res.options, "Select district");
});

districtSelect.addEventListener("change", async () => {
  resetBelow(2);
  if (!districtSelect.value) return;
  const res = await loadOptions({ state: stateSelect.value, district: districtSelect.value });
  fillSelect(talukSelect, res.options, "Select taluk");
});

talukSelect.addEventListener("change", async () => {
  resetBelow(3);
  if (!talukSelect.value) return;
  const res = await loadOptions({ state: stateSelect.value, district: districtSelect.value, taluk: talukSelect.value });
  fillSelect(villageSelect, res.options, "Select village");
});

villageSelect.addEventListener("change", async () => {
  electionInfo.classList.add("hidden");
  locError.classList.add("hidden");
  continueBtn.disabled = true;
  matchedElection = null;
  if (!villageSelect.value) return;

  const { elections } = await apiFetch("/elections");
  matchedElection = elections.find((e) => e.state === stateSelect.value);

  if (!matchedElection) {
    locError.textContent = "No election is currently scheduled for this state.";
    locError.classList.remove("hidden");
    return;
  }

  electionInfo.classList.remove("hidden");
  if (matchedElection.status === "ongoing") {
    electionInfo.innerHTML = `<b>${matchedElection.title}</b><br>Polling is open today (${fmtDate(matchedElection.startDate)}). You may cast your vote now.`;
    continueBtn.disabled = false;
  } else if (matchedElection.status === "upcoming") {
    electionInfo.innerHTML = `<b>${matchedElection.title}</b><br>Polling has not opened yet. Voting begins on ${fmtDate(matchedElection.startDate)}.`;
    continueBtn.disabled = true;
  } else {
    electionInfo.innerHTML = `<b>${matchedElection.title}</b><br>Polling for this election closed on ${fmtDate(matchedElection.endDate)}.`;
    continueBtn.disabled = true;
  }
});

continueBtn.addEventListener("click", () => {
  if (!matchedElection) return;
  localStorage.setItem(
    "dvs_vote_context",
    JSON.stringify({
      electionId: matchedElection.id,
      state: stateSelect.value,
      district: districtSelect.value,
      taluk: talukSelect.value,
      village: villageSelect.value,
    })
  );
  window.location.href = "ballot.html";
});
