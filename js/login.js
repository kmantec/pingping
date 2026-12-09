import {
  isAllowedUser,
  isAuthConfigured,
  loginWithGoogle,
  safeReturnPath,
  signOutUser,
  waitForUser
} from "./auth-shared.js";

const $ = (selector) => document.querySelector(selector);

function friendlyError(error) {
  const code = (error && error.code) || "";
  if (code === "auth/not-allowed") return "This account is not authorised for the family pages.";
  if (code === "auth/popup-closed-by-user") return "Google sign-in was cancelled.";
  if (code === "auth/popup-blocked") return "Your browser blocked the sign-in window. Allow pop-ups and try again.";
  if (code === "auth/cancelled-popup-request") return "Another sign-in window is already open.";
  if (code === "auth/too-many-requests") return "Too many attempts. Please wait a moment and try again.";
  if (code === "auth/network-request-failed") return "Network error. Check the connection and try again.";
  return (error && error.message) || "Unable to sign in.";
}

async function init() {
  const destination = safeReturnPath();
  const note = $("#returnNote");
  if (destination && destination !== "/pingping/") {
    note.textContent = "You will be taken back to the page you asked for.";
  }

  if (!isAuthConfigured()) {
    $("#setupRequired").hidden = false;
    $("#loginBtn").disabled = true;
    return;
  }

  const existing = await waitForUser();
  if (existing && isAllowedUser(existing)) {
    window.location.replace(destination);
    return;
  }
  if (existing) await signOutUser();

  if (new URLSearchParams(window.location.search).get("error") === "unauthorized") {
    const msg = $("#loginMsg");
    msg.className = "msg err";
    msg.textContent = "That account is not on the family list.";
  }

  $("#loginBtn").addEventListener("click", async () => {
    const button = $("#loginBtn");
    const msg = $("#loginMsg");
    button.disabled = true;
    msg.className = "msg";
    msg.textContent = "Signing in…";
    try {
      await loginWithGoogle();
      window.location.replace(destination);
    } catch (error) {
      button.disabled = false;
      msg.className = "msg err";
      msg.textContent = friendlyError(error);
    }
  });
}

init();
