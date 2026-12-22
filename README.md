# Academic website: JarPhys publication target

This is a portable, initially empty version of the approved academic homepage.
It contains no Atomring simulation, no credentials, no ChatGPT Sites metadata,
and no student or Mentor data. It requires no build process or server-side code.

## GitHub Pages

Place these files at the root of the selected website repository, on its
publishing branch. When public publication is authorized and all legal notice
and privacy information is complete, configure Pages for that branch and root.
The site also works under a repository subpath (all URLs are relative).

For local testing, serve the repository directory using a static web server
(e.g. `python3 -m http.server 8000`). Do not open index.html via file:// because
the catalog is loaded as JSON over HTTP.

## Publication contract for JarPhys

JarPhys shall prepare and validate the files entirely on the private side.
Only explicitly approved public exports may enter this repository. Do not copy
internal exercise solutions, session logs, source uploads, credentials, or
unreleased materials to this repository. No visitor needs access to Photon.

The website automatically generates category groups and initially collapsed
entries from `catalog.json`. It preserves the established typography, layout,
language toggle, and preview placement. Do not edit index.html for each entry.

- Categories are the stable IDs in `catalog.json`. New categories require
  bilingual titles and may be added when needed.
- The ID is a unique, stable, lowercase slug (a–z, 0–9, hyphen).
- An entry must reference standalone HTML simulations in both languages.
  The download uses the same HTML file as the open link.
- Every asset path is repository-relative under `simulations/<id>/`.
  No absolute, external, credentials-containing, or parent-relative paths.
- `preview` is optional, use PNG/WebP/JPEG and localized alt text/caption.
- `exercise` is optional, a language map for an explicitly approved PDF.
- `solution` is optional, **omit by default** and only add if separately
  approved. If the file contains both the task and solution, do not release it
  as an exercise before extracting and verifying the intended pages.
- Preserve unpublished revisions in JarPhys, not in the public repository.
- A repeat publication updates the existing item by ID, never appends a duplicate.
- Atomically commit the entry and its referenced files; validate all local
  paths and content before pushing. Handle repository conflicts safely.
- Report actual deployment status instead of claiming publication on push.
- Never put a GitHub access token in any public website file.

The initial catalog has zero entries. Here is an **illustrative schema example**
to guide publication; it is not an existing file or deployed entry:

```json
{
  "id": "atomring",
  "category": "quantum-mechanics",
  "title": {
    "de": "Quantendynamik im Atomring",
    "en": "Quantum dynamics in an atomic ring"
  },
  "description": {
    "de": "Zeitentwicklung eines Elektrons auf einem Ring mit Zentralatom.",
    "en": "Time evolution of an electron in a ring with a central atom."
  },
  "version": "1.0.0",
  "simulation": {
    "de": "simulations/atomring/de.html",
    "en": "simulations/atomring/en.html"
  },
  "preview": {
    "src": "simulations/atomring/preview.png",
    "alt": {"de": "Atomring", "en": "Atomic ring"},
    "caption": {"de": "Dark State, N = 8, k = 1", "en": "Dark state, N = 8, k = 1"}
  },
  "exercise": {
    "de": "simulations/atomring/exercise-de.pdf"
  }
}
```

Append or replace the item in `simulations` in the root catalog. Place every
referenced file at the path specified. The site renders both languages and keeps
entries collapsed until their title is clicked.

## Before public launch

The current footer provides contact information but is not a complete legal
notice. Confirm the authorized public audience, the full necessary legal notice
and privacy information, and rights to the teaching materials before launch.
