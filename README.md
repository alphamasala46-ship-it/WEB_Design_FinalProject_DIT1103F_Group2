# CivicTrack SL

CivicTrack SL is a civic-services prototype for Sierra Leone. Citizens can report community issues, submit birth certificate requests, and follow the status of their requests. The same portal includes a crop marketplace, learning resources, and a directory of services.

**A complaint can be submitted immediately.** The person who reported it can add their current location later, once their device and browser can share it.

## Quick start

You’ll need **Node.js 22.13 or newer** and npm. Run these commands from the folder containing `package.json`.

```sh
npm ci
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Choose **Sign in**, create an account, and select **Civic requests** in the workspace. CivicTrack creates its SQLite database on first run. An empty request list is expected on a fresh installation..

## Submit and track a complaint

1. Sign in and open **Civic requests**.
2. Choose **complaint**, enter a subject and description, and select **Submit civic request**.
3. Find the saved complaint under **My submitted requests**. You can check its status here or return any time to add its location.
4. Select **Add current location** while at the place you want to report. Allow your browser to share your device’s position.
5. When the location is saved, use **View on map** to check it.

Submitting a complaint never requires browser location permission. If location access is blocked or the device can’t determine its position, the complaint remains saved. Enable location services and site permissions, then retry from the same complaint. Browser location access requires HTTPS or localhost. A plain HTTP address on your local network generally won’t work for geolocation.

CivicTrack collects a single position when you choose to share it. Only the submitter and administrators can see the saved coordinates in CivicTrack. **View on map** opens those coordinates in Google Maps. Birth certificate requests use the same submission and status workflow without a location step.

## What’s included

| Area | Features |
| --- | --- |
| Civic requests | Community complaints, birth certificate requests, optional location sharing, and status tracking |
| Administration | Review users, crop listings, orders, and civic requests. Update listing, order, and request statuses. |
| Crop marketplace | Farmer listings with photos, stock tracking, and signed-in buyer orders |
| Learning | Shared PDF resources, bookmarks, community Q&A, and an optional AI tutor |
| Jobs and services | Role-based service directory, job resources, and private PDF storage for job seekers |
| Accessibility | Text-size controls, Simple Mode, device speech, and optional ElevenLabs voice |

## Administrator setup

Set `ADMIN_EMAIL` to an email address that has not been registered on this installation and `ADMIN_PASSWORD` to a unique password of at least 12 characters. Supply them through the server environment or your local `.env` file. Restart CivicTrack, sign in with the new account, and open **Admin portal**.

Under **Requests**, a complaint awaiting coordinates shows **Location pending**. When the submitter adds their location, reopen or refresh the admin view to see **View on map**. Civic request statuses are `submitted`, `under-review`, `ready`, and `resolved`.

## Configuration

CivicTrack runs locally with no environment variables. The start script loads `.env` when that file is present. Keep credentials in your local or hosting environment.

| Variable | Purpose |
| --- | --- |
| `PORT` | HTTP server port. Defaults to `3000`. |
| `PUBLIC_ORIGIN` | Browser-facing origin when running behind an HTTPS reverse proxy, such as `https://civictrack.example.org`. |
| `NODE_ENV` | Set to `production` for HTTPS deployments to enable secure session cookies. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Create an administrator on startup if the address is new. |
| `GROQ_API_KEY`, `GROQ_MODEL` | Enable the Groq tutor. The default model is `llama-3.1-8b-instant`. |
| `OPENAI_API_KEY`, `OPENAI_MODEL` | Enable the OpenAI tutor. The default model is `gpt-4o-mini`. |
| `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`, `ELEVENLABS_MODEL` | Enable custom speech with a voice you have permission to use. The default model is `eleven_multilingual_v2`. |

When both AI providers are configured, CivicTrack uses Groq. The tutor sends the question and recent conversation context to the configured provider. Custom speech sends the text being read to ElevenLabs. Device speech is available without an ElevenLabs key.

Edit [`public/links.js`](public/links.js) to configure job, WAEC, and service-directory links. Some entries use example URLs or show **Link pending** until a destination is configured.

## Project structure

```text
CivicTrack-Assignment/
├── server.js               Express routes, authentication, and SQLite storage
├── package.json            Node.js runtime requirements and start command
├── package-lock.json       Locked npm dependencies
├── public/
│   ├── index.html          Public homepage
│   ├── dashboard.html      Signed-in workspace
│   ├── admin.html          Administrator view
│   ├── app.js              Workspace rendering and API calls
│   ├── links.js            Configurable links and service destinations
│   └── workspace-services.js
└── data/
    └── portal.db           Created at runtime
```

The frontend uses standard HTML, CSS, and JavaScript. Express 5 serves the web pages and JSON API. The backend uses Node’s built-in `node:sqlite` module. For the complaint flow, `POST /api/requests` creates the request and `POST /api/requests/:id/location` lets its owner attach coordinates to an existing complaint.

## Verify the complaint flow

- Submit a complaint with location permission blocked. Confirm it appears under **My submitted requests**.
- Try **Add current location** with access blocked. Reload the page and confirm the complaint is still there.
- Allow location and retry. Confirm **View on map** appears on the complaint and in the admin portal.
- Submit a birth certificate request and confirm it appears without a location action.

## Existing installations

Back up your `data/` directory before upgrading. Keep your existing `.env` and `data/portal.db` when replacing the source files. On startup, CivicTrack automatically adds nullable location columns to older databases and preserves saved requests.

CivicTrack SL is an assignment prototype. It records birth certificate requests but does not issue certificates or submit applications to a government agency. The marketplace records orders but does not process payments.
