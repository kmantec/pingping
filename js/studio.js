import { currentUser, isAuthConfigured } from "./auth-shared.js";

const ICONS = {
  compass:
    '<path d="M12 3.2v2.4M12 18.4v2.4M4.6 7.6l2.1 1.2M17.3 15.2l2.1 1.2M4.6 16.4l2.1-1.2M17.3 8.8l2.1-1.2"/><circle cx="12" cy="12" r="3.2"/>',
  book:
    '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15.5H6.5A2.5 2.5 0 0 0 4 21V5.5Z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H19"/>',
  flask:
    '<path d="M9.5 3h5M10.5 3v5.2L5.9 17a2.4 2.4 0 0 0 2.1 3.5h8a2.4 2.4 0 0 0 2.1-3.5L13.5 8.2V3"/><path d="M7.6 13.8h8.8"/>'
};

const grid = document.getElementById("subjectGrid");
const userBadge = document.getElementById("barUser");

function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (ICONS[name] || ICONS.compass) + "</svg>";
}

function card(subject) {
  const open = subject.status === "open";
  const el = document.createElement(open ? "a" : "article");
  el.className = "card card-" + subject.accent + (open ? "" : " card-soon");
  if (open) {
    el.href = subject.href;
    el.setAttribute("data-subject", subject.id);
  } else {
    el.setAttribute("aria-disabled", "true");
  }

  const facts = (subject.facts || [])
    .map(([label, value]) => `<li><strong>${label}</strong><span>${value}</span></li>`)
    .join("");

  el.innerHTML =
    '<div class="card-top">' +
      '<span class="card-icon">' + icon(subject.icon) + "</span>" +
      '<span class="card-state">' + (open ? "Open" : "In progress") + "</span>" +
    "</div>" +
    '<p class="card-subject">' + subject.subject + "</p>" +
    "<h2>" + subject.title + "</h2>" +
    '<p class="card-blurb">' + subject.blurb + "</p>" +
    (facts ? '<ul class="card-facts">' + facts + "</ul>" : "") +
    (open
      ? '<span class="card-go">' + (subject.requiresLogin ? "Sign in to enter" : "Enter") +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></span>'
      : '<span class="card-go card-go-soon">Coming later</span>');

  return el;
}

function paint(user) {
  const subjects = window.PINGPING_SUBJECTS || [];
  grid.replaceChildren(...subjects.map(card));

  if (user) {
    userBadge.textContent = user.email || "Signed in";
    userBadge.dataset.state = "in";
  } else {
    userBadge.textContent = isAuthConfigured() ? "Not signed in" : "Sign-in unavailable";
    userBadge.dataset.state = "out";
  }

  // The AMC card's wording depends on whether there is already a session.
  const amc = grid.querySelector('[data-subject="amc8"] .card-go');
  if (amc) {
    amc.childNodes[0].nodeValue = user
      ? "Open the AMC room "
      : "Sign in to enter ";
  }
}

paint(null);
currentUser().then(paint).catch(() => paint(null));
