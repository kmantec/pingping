/* Shared auth configuration for every Pingping page on kmantec.github.io.
   The Firebase web config is public by design (it is not a password); the
   allowlist of UIDs is what decides who gets in. Same project, same allowlist
   as pingping-portfolio so one sign-in covers the hub, the studio and the
   portfolio. */
window.PINGPING_AUTH = {
  firebase: {
    apiKey: "AIzaSyA4HeBbchLyDjzdjAzeTrk9EuXX7IB5u1I",
    authDomain: "pingping-portfolio.firebaseapp.com",
    projectId: "pingping-portfolio",
    appId: "1:769351009890:web:515aa3962269875de6333b"
  },

  // Firebase Console -> Authentication -> Users
  allowedUids: [
    "V7H0qFyOwoePChyEG4ju5QYkWNl2", // Pingping
    "UB8EoJajoSXHsXQFyOzJVituP3G2", // Dad
    "xUPFfDuynPZx2SW1R57YL8fegOp1", // Mom
    "UyIHDYidW5e4XdOVpqKV8XtBiSH3"  // Pingping (second device account)
  ],

  // Where an unauthenticated visitor is sent. Absolute so it works from any
  // page on the same origin, including the AMC app in its own repository.
  loginPath: "/pingping/login.html",

  // Pages this login page is allowed to bounce back to.
  returnAllowlist: [
    "/pingping/",
    "/pingping/learning/",
    "/pingping/amc/",
    "/pingping-portfolio/",
    "/pingping-portfolio/index.html",
    "/pingping-portfolio/admin.html",
    "/AMC-Tutorial/",
    "/AMC-Tutorial/index.html"
  ]
};
