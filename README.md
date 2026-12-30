# Hiram Farm Hub

Activities, visuals, supplies and training for farm staff and farmers. Started from ycarehub, with its own saved settings, PIN and data.

Live at https://cap136.github.io/HiramFarmHub/. Starter drafts: check them against Hiram Farm's own policies.

**Never put farmers' names, service plans, health details or Medicaid numbers in this repo or on the site.**

- `data/areas.js`, `data/plans.js`: 8 areas and 48 starter activities
- `data/tags.js`: AFLS, EF and SEL tags for each activity (suggestions, not scores)
- `data/inventory.js`: what the activities use
- `data/visuals.js`, `data/pics/`: printable visuals (pictures: Fluent Emoji by Microsoft, MIT license)
- `data/day.js`, `data/requirements.js`, `data/training.js`, `data/reference.js`: the other tabs
- `tasks.js`: the Task analysis tab (jobs broken into steps, and routines). Saved to the Routines tab of the supplies sheet
- `land.js`, `data/crops.js`: Land planning, inside the hub that has the Garden (maps to scale, crops, builds, dates) and its crop list. Saved to the Routines tab of the supplies sheet with kind "land"
- `leads.js`: a tab for each hub (Annex, Farm House, Barn), the owner-only Lead hubs tab, lead sign-in and the owner's Roles screen (`#roles`). Titles, areas, PINs, jobs and lead changes live in the supplies sheet (tabs Leads, Hub pages, Hub changes, Hub posts) and are laid over the site's own files. Never put a PIN or a person's name in this repo
- `data/studio.js`, `studio.html`: which Visuals Studio copy the pictures and ready-made routines come from (VS02)
- `lanyards.js`: staff cards
- `apps-script/supplies/Code.gs`: the Supplies tab's own sheet. Set up Dec 16, 2026. The sheet is private, and its codes live in its Settings tab.
- `data/site.js`, `data/pages.json`: edits made on the site. In pages.json, `_set-...` entries are looks shared by all or some activity plans
