renderNav("navBar");
if (Session.token) window.location.href = "dashboard.html";

let currentType = "mobile";
let currentIdentifier = "";

const labels = {
  mobile: { label: "Registered mobile number", placeholder: "e.g. 9876543210" },
  aadhar: { label: "Aadhaar number", placeholder: "e.g. 123456789012" },
  voterId: { label: "Voter ID", placeholder: "e.g. ABC1234567" },
};

document.querySelectorAll(".id-type-toggle button").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".id-type-toggle button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentType = btn.dataset.type;
    document.getElementById("identifierLabel").textContent = labels[currentType].label;
    document.getElementById("identifierInput").placeholder = labels[currentType].placeholder;
  });
});

const identifierError = document.getElementById("identifierError");
const otpError = document.getElementById("otpError");

document.getElementById("sendOtpBtn").addEventListener("click", async () => {
  identifierError.classList.add("hidden");
  const value = document.getElementById("identifierInput").value.trim();
  if (!value) {
    identifierError.textContent = "Please enter your " + labels[currentType].label.toLowerCase() + ".";
    identifierError.classList.remove("hidden");
    return;
  }
  currentIdentifier = value;
  const btn = document.getElementById("sendOtpBtn");
  btn.disabled = true;
  btn.textContent = "Sending...";
  try {
    const res = await apiFetch("/auth/send-otp", { method: "POST", body: JSON.stringify({ identifier: value }) });
    document.getElementById("step-identifier").classList.add("hidden");
    document.getElementById("step-otp").classList.remove("hidden");
    document.getElementById("otpSentHint").textContent = res.message;
    if (res.demoOtp) {
      const banner = document.getElementById("demoOtpBanner");
      banner.classList.remove("hidden");
      banner.innerHTML = `<b>Demo mode:</b> no SMS gateway is configured for this project, so your OTP is shown here for testing: <span class="mono" style="font-size:1.1rem;">${res.demoOtp}</span>`;
    }
  } catch (e) {
    identifierError.textContent = e.message;
    identifierError.classList.remove("hidden");
  } finally {
    btn.disabled = false;
    btn.textContent = "Send OTP";
  }
});

document.getElementById("backBtn").addEventListener("click", () => {
  document.getElementById("step-otp").classList.add("hidden");
  document.getElementById("step-identifier").classList.remove("hidden");
  otpError.classList.add("hidden");
});

document.getElementById("verifyOtpBtn").addEventListener("click", async () => {
  otpError.classList.add("hidden");
  const otp = document.getElementById("otpInput").value.trim();
  if (otp.length !== 6) {
    otpError.textContent = "Please enter the 6-digit OTP.";
    otpError.classList.remove("hidden");
    return;
  }
  const btn = document.getElementById("verifyOtpBtn");
  btn.disabled = true;
  btn.textContent = "Verifying...";
  try {
    const res = await apiFetch("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify({ identifier: currentIdentifier, otp }),
    });
    Session.token = res.token;
    Session.voter = res.voter;
    window.location.href = "dashboard.html";
  } catch (e) {
    otpError.textContent = e.message;
    otpError.classList.remove("hidden");
  } finally {
    btn.disabled = false;
    btn.textContent = "Verify & Login";
  }
});
