/* Firebase Google sign-in, shared by the hub, the learning studio and the AMC app.
   Mirrors pingping-portfolio's gate so one approval covers every Pingping page. */
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-app.js";
import {
  browserLocalPersistence,
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signOut
} from "https://www.gstatic.com/firebasejs/12.14.0/firebase-auth.js";

var config = window.PINGPING_AUTH || {};
var firebaseConfig = config.firebase || {};
var allowedUids = (config.allowedUids || []).map(function (uid) {
  return String(uid || "").trim();
}).filter(Boolean);

var LOGIN_PATH = config.loginPath || "/pingping/login.html";
var ALLOWED_RETURN = (config.returnAllowlist || []).map(function (p) {
  return String(p || "").trim();
}).filter(Boolean);

export function isAuthConfigured() {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId && allowedUids.length);
}

var app = isAuthConfigured() ? initializeApp(firebaseConfig) : null;
var auth = app ? getAuth(app) : null;
var provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

export function isAllowedUser(user) {
  return Boolean(user && allowedUids.indexOf(user.uid) >= 0);
}

export function waitForUser() {
  if (!auth) return Promise.resolve(null);
  return new Promise(function (resolve) {
    var stop = onAuthStateChanged(auth, function (user) {
      stop();
      resolve(user || null);
    });
  });
}

/* Where to send someone after they sign in. Only same-site paths on the
   allowlist are honoured, so a crafted ?next= cannot become an open redirect. */
export function safeReturnPath() {
  var raw = new URLSearchParams(window.location.search).get("next") || "";
  var decoded = "";
  try { decoded = decodeURIComponent(raw); } catch (error) { decoded = raw; }
  if (decoded && ALLOWED_RETURN.indexOf(decoded) >= 0) return decoded;
  return "/pingping/";
}

export function redirectToLogin(reason) {
  var here = window.location.pathname + window.location.search + window.location.hash;
  var params = new URLSearchParams({ next: here });
  if (reason) params.set("error", reason);
  window.location.replace(LOGIN_PATH + "?" + params.toString());
}

/* Resolve to the signed-in, allowed user, or send the visitor to the login page.
   Never resolves when it redirects — the page is on its way out. */
export async function requireAuthorizedUser() {
  if (!isAuthConfigured()) throw new Error("Sign-in is not configured.");
  var user = await waitForUser();
  if (!user) {
    redirectToLogin();
    return new Promise(function () {});
  }
  if (!isAllowedUser(user)) {
    await signOut(auth);
    redirectToLogin("unauthorized");
    return new Promise(function () {});
  }
  return user;
}

/* Soft check for pages that stay usable without signing in (the hub, the
   studio landing page). Resolves to null instead of redirecting. */
export async function currentUser() {
  if (!isAuthConfigured()) return null;
  var user = await waitForUser();
  if (user && !isAllowedUser(user)) {
    await signOut(auth);
    return null;
  }
  return user || null;
}

export async function loginWithGoogle() {
  if (!auth) throw new Error("Sign-in is not configured.");
  await setPersistence(auth, browserLocalPersistence);
  var result = await signInWithPopup(auth, provider);
  if (!isAllowedUser(result.user)) {
    await signOut(auth);
    var error = new Error("This account is not allowed.");
    error.code = "auth/not-allowed";
    throw error;
  }
  return result.user;
}

export function signOutUser() {
  return auth ? signOut(auth) : Promise.resolve();
}
