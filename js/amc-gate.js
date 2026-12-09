/* The AMC 8 room is the one place that insists on a session before it opens.
   The gate lives here rather than inside the AMC app so the app itself stays a
   plain static site (it can still be opened directly, but this is the front
   door the family uses). After a successful sign-in we forward to the app. */
import { isAllowedUser, isAuthConfigured, waitForUser } from "./auth-shared.js";

const title = document.getElementById("gateTitle");
const copy = document.getElementById("gateCopy");
const actions = document.getElementById("gateActions");
const whoLine = document.getElementById("whoLine");
const barUser = document.getElementById("barUser");

const LOGIN = (window.PINGPING_AUTH && window.PINGPING_AUTH.loginPath) || "/pingping/login.html";
const APP = "/AMC-Tutorial/";

function loginHref() {
  const next = encodeURIComponent("/pingping/amc/");
  return LOGIN + "?next=" + encodeURIComponent("/pingping/amc/");
}

function openApp() {
  window.location.replace(APP);
}

function showSignedOut() {
  barUser.textContent = "Not signed in";
  barUser.dataset.state = "out";
  title.textContent = "This room keeps her progress.";
  copy.textContent =
    "Papers she has opened, answers she has tried and the exam room record all belong to one account — so the AMC room asks for the family sign-in first.";
  actions.innerHTML =
    '<a class="btn btn-primary" href="' + loginHref() + '">Sign in to open the room</a>' +
    '<a class="btn btn-ghost" href="../index.html">Back to the studio</a>';
  whoLine.textContent = "";
}

function showSignedIn(user) {
  barUser.textContent = user.email || "Signed in";
  barUser.dataset.state = "in";
  title.textContent = "Ready when she is.";
  copy.textContent =
    "The room is unlocked for this browser. Papers, hints and the 40-minute exam room are all inside.";
  actions.innerHTML =
    '<button class="btn btn-primary" type="button" id="enterBtn">Enter the AMC room</button>' +
    '<a class="btn btn-ghost" href="../index.html">Back to the studio</a>';
  document.getElementById("enterBtn").addEventListener("click", openApp);
  whoLine.innerHTML = "Signed in as <strong>" + escapeHtml(user.displayName || user.email) + "</strong>";
}

function showUnauthorized() {
  barUser.textContent = "Not allowed";
  barUser.dataset.state = "out";
  title.textContent = "That account is not on the list.";
  copy.textContent =
    "The room only opens for the approved family Google accounts. Sign in with one of those, or ask Dad to add this account.";
  actions.innerHTML =
    '<a class="btn btn-primary" href="' + loginHref() + '">Try another account</a>' +
    '<a class="btn btn-ghost" href="../index.html">Back to the studio</a>';
  whoLine.innerHTML = '<span class="err">Signed out for safety.</span>';
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
}

/* Firebase loads from gstatic; on a slow connection the check can sit on
   "Checking…" for several seconds. Never leave the page stuck: after this long,
   treat it as signed out so the buttons appear. */
function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((resolve) => setTimeout(() => resolve(null), ms))
  ]);
}

async function init() {
  barUser.textContent = "Checking sign-in…";

  if (!isAuthConfigured()) {
    barUser.textContent = "Sign-in unavailable";
    title.textContent = "Sign-in is not configured.";
    copy.textContent = "The hub's data/auth.js is missing its Firebase settings, so this room cannot check who is asking.";
    actions.innerHTML = '<a class="btn btn-ghost" href="../index.html">Back to the studio</a>';
    return;
  }

  const user = await withTimeout(waitForUser(), 9000);
  if (user && isAllowedUser(user)) showSignedIn(user);
  else if (user) showUnauthorized();
  else showSignedOut();
}

init();
