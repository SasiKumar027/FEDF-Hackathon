// ---------- Helpers ----------
const LS_USERS = "edu_users";
const LS_WEBINARS = "edu_webinars";
const LS_REGS = "edu_regs";
let currentUser = null;

function load(key) {
  return JSON.parse(localStorage.getItem(key) || "[]");
}
function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ---------- Initial dummy data ----------
if (load(LS_WEBINARS).length === 0) {
  save(LS_WEBINARS, [
    {
      id: 1,
      title: "Intro to Web Development",
      desc: "Basics of HTML, CSS and JS",
      date: "2025-12-10T18:00",
      link: "https://meet.google.com/vzn-nxht-ukw?authuser=0",
      recording: ""
    }
  ]);
}

// ---------- Section show/hide ----------
const homeSection   = document.getElementById("homeSection");
const signupSection = document.getElementById("signupSection");
const loginSection  = document.getElementById("loginSection");
const adminSection  = document.getElementById("adminSection");
const userSection   = document.getElementById("userSection");
const currentUserSpan = document.getElementById("currentUser");

function showSection(sec) {
  [homeSection, signupSection, loginSection, adminSection, userSection]
    .forEach(s => s.classList.add("hidden"));
  sec.classList.remove("hidden");
}

document.getElementById("showHomeBtn").onclick  = () => showSection(homeSection);
document.getElementById("showSignupBtn").onclick = () => showSection(signupSection);
document.getElementById("showLoginBtn").onclick  = () => showSection(loginSection);

// ---------- Render webinars ----------
function renderPublicWebinars() {
  const list = document.getElementById("publicWebinarList");
  const webinars = load(LS_WEBINARS);
  list.innerHTML = "";
  webinars.forEach(w => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <h3>${w.title}</h3>
      <p>${w.desc}</p>
      <p><strong>Date:</strong> ${w.date.replace("T", " ")}</p>
    `;
    list.appendChild(div);
  });
}

// ---------- Signup ----------
document.getElementById("signupForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("suName").value.trim();
  const email = document.getElementById("suEmail").value.trim();
  const pass = document.getElementById("suPassword").value;
  const role = document.getElementById("suRole").value;

  let users = load(LS_USERS);
  if (users.find(u => u.email === email)) {
    document.getElementById("signupMsg").textContent = "Email already used.";
    return;
  }
  const newUser = { id: Date.now(), name, email, pass, role };
  users.push(newUser);
  save(LS_USERS, users);
  document.getElementById("signupMsg").textContent = "Account created. Please login.";
  e.target.reset();
});

// ---------- Login ----------
document.getElementById("loginForm").addEventListener("submit", e => {
  e.preventDefault();
  const email = document.getElementById("liEmail").value.trim();
  const pass  = document.getElementById("liPassword").value;
  const users = load(LS_USERS);
  const user = users.find(u => u.email === email && u.pass === pass);
  if (!user) {
    document.getElementById("loginMsg").textContent = "Invalid credentials.";
    return;
  }
  currentUser = user;
  currentUserSpan.textContent = `Logged in as ${user.name} (${user.role})`;
  document.getElementById("loginMsg").textContent = "";
  if (user.role === "admin") {
    showSection(adminSection);
    renderAdminWebinars();
  } else {
    showSection(userSection);
    renderUserWebinars();
  }
});

// ---------- Admin: create webinars ----------
document.getElementById("createWebinarForm").addEventListener("submit", e => {
  e.preventDefault();
  const title = document.getElementById("wbTitle").value.trim();
  const desc  = document.getElementById("wbDesc").value.trim();
  const date  = document.getElementById("wbDate").value;
  const link  = document.getElementById("wbLink").value.trim();
  const rec   = document.getElementById("wbRecording").value.trim();

  let webinars = load(LS_WEBINARS);
  const newW = {
    id: Date.now(),
    title,
    desc,
    date,
    link,
    recording: rec
  };
  webinars.push(newW);
  save(LS_WEBINARS, webinars);
  e.target.reset();
  renderAdminWebinars();
  renderPublicWebinars();
});

function renderAdminWebinars() {
  const list = document.getElementById("adminWebinarList");
  const webinars = load(LS_WEBINARS);
  const regs = load(LS_REGS);
  list.innerHTML = "";
  webinars.forEach(w => {
    const registered = regs.filter(r => r.webinarId === w.id);
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <h3>${w.title}</h3>
      <p>${w.desc}</p>
      <p><strong>Date:</strong> ${w.date.replace("T"," ")}</p>
      <p><strong>Registrations:</strong> ${registered.length}</p>
      <p><strong>Meeting link:</strong> <a href="${w.link}" target="_blank">Join</a></p>
      ${w.recording ? `<p><strong>Recording:</strong> <a href="${w.recording}" target="_blank">Watch</a></p>` : ""}
    `;
    list.appendChild(div);
  });
}

// ---------- User: list & register ----------
function renderUserWebinars() {
  const list = document.getElementById("userWebinarList");
  const webinars = load(LS_WEBINARS);
  const regs = load(LS_REGS);
  list.innerHTML = "";
  webinars.forEach(w => {
    const already = regs.find(r => r.webinarId === w.id && r.userId === currentUser.id);
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <h3>${w.title}</h3>
      <p>${w.desc}</p>
      <p><strong>Date:</strong> ${w.date.replace("T"," ")}</p>
      <button data-id="${w.id}" class="regBtn" ${already ? "disabled" : ""}>
        ${already ? "Registered" : "Register"}
      </button>
      <a href="${w.link}" target="_blank">Join Live</a>
      ${w.recording ? `<a href="${w.recording}" target="_blank">Recording</a>` : ""}
    `;
    list.appendChild(div);
  });

  list.querySelectorAll(".regBtn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.getAttribute("data-id"));
      let regs = load(LS_REGS);
      if (!regs.find(r => r.webinarId === id && r.userId === currentUser.id)) {
        regs.push({ id: Date.now(), webinarId: id, userId: currentUser.id });
        save(LS_REGS, regs);
        renderUserWebinars();
        renderAdminWebinars();
      }
    });
  });
}

// ---------- On first load ----------
renderPublicWebinars();
showSection(homeSection);

let pendingOTP = null; // { email, code }
// ---------- Forgot password / OTP login ----------

// Show OTP form when clicking "Forgot password?"
document.getElementById("forgotBtn").addEventListener("click", () => {
  document.getElementById("otpForm").classList.remove("hidden");
  document.getElementById("loginMsg").textContent = "";
});

// Generate a 6‑digit OTP
function generateOTP() {
  let digits = "0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += digits[Math.floor(Math.random() * digits.length)];
  }
  return code;
}

// Send OTP (simulated)
document.getElementById("sendOtpBtn").addEventListener("click", () => {
  const email = document.getElementById("otpEmail").value.trim();
  const users = load(LS_USERS);
  const user = users.find(u => u.email === email);

  const msg = document.getElementById("otpMsg");

  if (!user) {
    msg.textContent = "No account found for this email.";
    return;
  }

  const code = generateOTP();
  pendingOTP = { email, code };

  // In a real app you would send this code by email.
  // For college demo, display it on screen.
  msg.textContent = `OTP sent to your email (demo code: ${code})`;
});

// Verify OTP and log in
document.getElementById("otpForm").addEventListener("submit", e => {
  e.preventDefault();
  const email = document.getElementById("otpEmail").value.trim();
  const code  = document.getElementById("otpCode").value.trim();
  const msg   = document.getElementById("otpMsg");

  if (!pendingOTP || pendingOTP.email !== email || pendingOTP.code !== code) {
    msg.textContent = "Invalid OTP or email.";
    return;
  }

  const users = load(LS_USERS);
  const user = users.find(u => u.email === email);
  if (!user) {
    msg.textContent = "User not found.";
    return;
  }

  // OTP correct -> log in user
  pendingOTP = null;
  currentUser = user;
  currentUserSpan.textContent = `Logged in as ${user.name} (${user.role})`;

  if (user.role === "admin") {
    showSection(adminSection);
    renderAdminWebinars();
  } else {
    showSection(userSection);
    renderUserWebinars();
  }
});
