# Campus SOS (prototype)

A small prototype of a campus emergency alert flow. A student sends an SOS from the **Student phone** view, and a responder acknowledges and resolves it from the **Responder desk** view.

**Live demo:** https://campus-sos-prototype-1.vercel.app/

## How it works

- **Student phone**: pick the type of emergency, your location, add an optional note, and press **SEND SOS**. You then see the live status of your alert (Sent, Acknowledged, Resolved).
- **Responder desk**: every alert appears with its time, type, location and note. Responders can **Acknowledge** and **Resolve** alerts. A badge on the tab shows how many alerts are still open.
- Everything runs in the browser page. Alerts are kept in `localStorage`, and two tabs of the same browser stay in sync.
- In the full build, alerts would be stored in Firebase so students' phones and responders' desks update across devices.

## Project structure

```
campus-sos-prototype/
├── index.html
├── css/style.css
├── js/app.js
├── vercel.json
├── .gitignore
└── README.md
```

No build step and no dependencies. It is plain HTML, CSS and JavaScript.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploy

**Vercel:** import the GitHub repo at https://vercel.com/new, keep the defaults (Framework: Other, no build command, output directory is the root), and click Deploy.

**GitHub Pages:** in the repo go to Settings, Pages, choose the `main` branch and the `/ (root)` folder.

## Next steps

- Replace `localStorage` with Firebase Firestore so alerts sync across devices.
- Add student login and real location sharing.
- Push notifications for responders.
