/* Hub: show who is signed in, and whether the portfolio door will ask again.
   Nothing here gates access — the portfolio and the AMC room each check the
   same session themselves. This is only a status line so the family knows
   what to expect before clicking. */
import { currentUser, isAuthConfigured } from "./auth-shared.js";

const who = document.getElementById("who");
const badge = document.getElementById("learningBadge");
const lock = document.querySelector('[data-lock="portfolio"]');

function paint(user) {
  if (!who) return;

  if (user) {
    const name = user.displayName ? user.displayName.split(" ")[0] : user.email;
    who.innerHTML = "Signed in as <strong>" + escapeHtml(name) + "</strong>";
    if (lock) {
      lock.hidden = false;
      lock.dataset.state = "in";
      lock.querySelector("span").textContent = "Session active";
    }
  } else {
    who.textContent = isAuthConfigured()
      ? "Private family space · sign-in required inside"
      : "Private family space";
    if (lock) lock.hidden = true;
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
}

/* The badge counts what the studio actually has open, so it stays true when a
   subject is added or finished. */
function countRooms() {
  var subjects = window.PINGPING_SUBJECTS || [];
  var open = subjects.filter(function (s) { return s.status === "open"; }).length;
  var soon = subjects.length - open;
  if (!badge) return;
  if (!subjects.length) { badge.textContent = "Maths"; return; }
  badge.textContent = open + (open === 1 ? " room open" : " rooms open") + (soon ? " · " + soon + " planned" : "");
}

countRooms();
currentUser().then(paint).catch(() => paint(null));
