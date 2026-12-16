# Trakzee Today Activity — Live Dashboard & Isolated Edit Sandbox

A 1:1 Trakzee Today Activity UI & UX live fleet dashboard with an isolated editable sandbox. Works both as a local Python server and as a static GitHub Pages site (`index.html` + `css/` + `js/` + `assets/`).

## Local Run
```bash
python3 server.py --port 8767
```
- **Live Report View:** `http://127.0.0.1:8767/report?type=today-activity`
- **Editable Sandbox:** `http://127.0.0.1:8767/edit`

## GitHub Pages Hosting
Push this folder to the root of a GitHub repository and enable **Settings → Pages → Deploy from `main` branch (`/ (root)`)**:
- **Today Activity:** `https://<username>.github.io/<repo>/?type=today-activity`
- **Edit Mode:** `https://<username>.github.io/<repo>/?mode=edit`
- **Live Fleet Dashboard:** Left-rail **Dashboard → Fleet Overview (Live)**
