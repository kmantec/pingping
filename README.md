# Pingping — home hub

One address for both of Pingping's spaces:

- **`/pingping/`** — the hub. Two doors: the achievement portfolio and the learning studio.
- **`/pingping/learning/`** — the studio. Subject cards; the maths room is open, others are marked as coming.
- **`/pingping/amc/`** — the sign-in gate in front of the AMC 8 app.
- **`/pingping/login.html`** — the family Google sign-in.

The portfolio and the AMC 8 app stay in their own repositories. This repo only
holds the hub, the studio and the login page.

## How access works

Sign-in uses the same Firebase project as `pingping-portfolio`
(`pingping-portfolio`, Spark plan). Only the four UIDs listed in
`data/auth.js` are allowed. Because every page lives on the same origin
(`kmantec.github.io`), one sign-in is shared by the hub, the studio, the AMC
room and the portfolio.

- `js/auth-shared.js` — the whole gate: Google popup, UID allowlist, and a
  return-path allowlist so `?next=` cannot be used as an open redirect.
- `data/auth.js` — the public Firebase config plus the allowlist. The API key
  here is public by design; the UID list is what actually decides entry.
- `js/amc-gate.js` — the only page that insists on a session.

The AMC app itself is still a plain static site. The gate is the family's front
door; someone who knows the direct URL can still open the app. If you want that
closed too, the app needs its own `requireAuthorizedUser()` call at boot.

## Adding a subject later

Edit `data/subjects.js` — that is the whole job. Each entry renders as a card:
`status: "open"` with an `href` makes it clickable, `status: "soon"` shows it as
planned. The hub's "N rooms open · M planned" badge counts the same file, so the
two can never disagree. Nothing else needs editing.

To open a new room:

1. Put its files in a sibling repo, e.g. `pingping-science`.
2. Add an entry to `data/subjects.js` with `href: "/pingping-science/"`.
3. Add that path to `returnAllowlist` in `data/auth.js` if the room has its own
   sign-in page, so `?next=` can point at it.

The studio card for a room with `requiresLogin: true` links to `/pingping/amc/`
style gate pages. A new room can reuse `js/auth-shared.js` unchanged:
`requireAuthorizedUser()` for pages that must not render without a session, or
`currentUser()` for pages that stay usable but personalise themselves.

## Local preview

The pages use absolute paths (`/pingping/...`), so serve the parent directory:

```sh
# from a folder that contains pingping/ and pingping-portfolio/
python -m http.server 8130
# hub:      http://localhost:8130/pingping/
# studio:   http://localhost:8130/pingping/learning/
# gate:     http://localhost:8130/pingping/amc/
# login:    http://localhost:8130/pingping/login.html
```

## Deploying

Push to `main`; GitHub Pages serves the repo root at
`https://kmantec.github.io/pingping/`. First deploy needs Pages enabled once:
Settings → Pages → Source: `main` / `/ (root)`.

## Checks

`node --check` covers the scripts. The rendered pages were smoke-tested in real
Chrome over CDP: all four load with no console errors, the studio renders three
cards, and the gate resolves to "Not signed in" with both buttons present.
