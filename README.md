# NoteNest

A full-stack note-taking app built with Express, Socket.IO and a responsive vanilla-JS frontend. No MongoDB or external database is required.

## Run locally (Windows / VS Code)

1. Install Node.js LTS (Node 20 or newer).
2. Open this folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:

```powershell
npm install
npm run dev
```

5. Open http://localhost:3000

## Deploy free on Render

1. Create a GitHub account and a new repository named `notenest`.
2. Upload the contents of this folder to the repository (the `package.json` must be in the repository root).
3. Sign in to https://render.com using GitHub.
4. Choose **New + → Web Service**, connect the `notenest` repository.
5. Render detects `render.yaml`. Confirm:
   - Build command: `npm install`
   - Start command: `npm start`
   - Instance type: Free
6. Click **Create Web Service** and wait for deployment. Render will provide a public `https://...onrender.com` URL.

## Important storage note

This no-database version stores notes in the Node.js process memory. It supports the Notes API and live updates across connected browsers/tabs while the server is running. Notes are cleared when the server restarts, redeploys, or sleeps and wakes on a free hosting plan. It is suitable for a demo/class project, not permanent production storage. To keep notes permanently, add a database or durable storage later.

## Features

- Create, read, update and delete notes (`POST/GET/PUT/DELETE /api/notes`)
- Pinned notes, tags, search and six card colours
- Live updates across connected tabs with Socket.IO
- Markdown write/preview (HTML is escaped before rendering)
- Export all notes as Markdown; print/save as PDF using the browser print dialog
- Responsive layout

## API

- `GET /api/health`
- `GET /api/notes`
- `POST /api/notes` — requires a non-empty `title`
- `PUT /api/notes/:id`
- `DELETE /api/notes/:id`
