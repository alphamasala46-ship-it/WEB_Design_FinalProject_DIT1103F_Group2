# CivicTrack SL
Vanilla HTML/CSS/JavaScript frontend, Express backend, SQLite (built into Node 22.13+).

## Run locally
Install Node.js 22.13 or newer. In this folder run `npm install` then `npm start`. Open http://localhost:3000. Do not open index.html directly for backend features.

Create a citizen or farmer account in the sign-in dialog. Farmer accounts can publish listings with photos; another account can place orders. Civic requests are stored locally. No sample records are seeded.

To create an administrator, start once with environment variables ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters). Example on Linux: `ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD='replace-with-a-unique-password' npm start`. Sign in with that account. The admin portal can view records and update statuses. Data persists in data/portal.db. Back up this file securely.

This is a local prototype migration, not an official government service. Google OAuth, email verification, password reset, payments, existing Payload database migration, full CMS and farmer listing editing/deletion are not implemented. Before public deployment add HTTPS, rate limiting, privacy controls, audit logging, backups, security review and operational testing. The design is adapted from the original source, not pixel-identical. No React, Next.js, TypeScript or Tailwind is required.

Assignment edition: dedicated HTML routes, public About/Services/Contact pages, mobile menu, and database-backed contact form. Live testing pending.

## Education and accessibility update
Register as student or teacher (or other new account types). Open Education from navigation. Upload only authorized PDF files, up to 5 MB. Resources and Q&A are shared among signed-in users. No WAEC papers are bundled. The AI tutor supports Groq and OpenAI API keys. See the setup steps below. Speech features depend on browser support and may use external speech services. English only for speech in this version. New non-education roles currently share the general dashboard; specialized job/business workflows, moderation, quizzes and study planner are not implemented. Do not deploy publicly without moderation, privacy and security review. Existing data/portal.db should be backed up before replacing source files.

## V5 workspace update
Dashboard navigation uses hash routes and a persistent shell. Role-specific menus hide unrelated tools. Job seekers can store private PDF documents. Edit `public/links.js` to replace all example.com links with verified application and WAEC URLs. Voice selection uses browser-installed voices; natural voices vary by device. Keep your existing data/portal.db when upgrading (back it up first). Browser and API integration tests remain necessary. Do not upload sensitive documents to a public prototype without additional security and privacy review.

## V6 visual and voice update
The dashboard uses a persistent forest-green sidebar, responsive cards, role-specific tools and existing real record counts. Public homepage branding now includes education and employment. Existing SQLite schema is retained. Back up data/portal.db before upgrading.

Copy `.env.example` to `.env`, enter your ElevenLabs API key and voice ID (a voice you own or have permission to use), then restart with `npm start`. Open Accessibility, select Custom natural voice, and use Preview custom voice or Read page aloud. With Custom natural voice selected, Read page aloud sends up to 1200 characters to ElevenLabs when clicked. On the first homepage visit in a tab, CivicTrack reads a short welcome and the public homepage introduction with the selected voice engine. Use Stop reading beside Accessibility to stop it. If a browser blocks autoplay, use Start reading. Device voice remains available without credentials. Custom voice quality and language support depend on your selected voice and provider. Voice requests are rate limited in memory; production deployments need stronger quotas and monitoring.

Job and WAEC URLs remain in public/links.js. No live credentials or real external links are bundled. JavaScript syntax checked; browser and provider tests are still required.

### V7 homepage fix
Restores the hero image in normal mode and a dark readable gradient in Simple Mode. Disable Simple Mode to show photography. Hard refresh after updating.

## V8 design update
Unified surfaces, visible form borders, role-specific banners, accessible contrast without global filters, and cache-busted assets. Existing backend and database schema retained.

## V10 public wireframe update
Public pages use a responsive shared design. Jobs and WAEC links are placeholders. Practice exams and ID card requests are not implemented. Existing private workspace and database retained.

## Running behind an HTTPS reverse proxy
Set `PUBLIC_ORIGIN` to the browser-facing origin (scheme and hostname, with the port if needed). Local development works without this setting.

## Complaint locations

Sign in and open **Civic requests**. Submit your complaint, then find it under **My submitted requests** and choose **Add current location**. Allow browser location access to attach your current coordinates. If access is blocked or the location is unavailable, you can try again from the saved complaint later. Geolocation works over HTTPS or on localhost for local development.

The submitter and administrators can view the saved location and open it on a map. The database upgrade runs automatically and preserves existing requests. Birth certificate requests do not ask for location.

## Voice configuration update
Copy `.env.example` to `.env` and enter your ElevenLabs key and voice ID to enable custom voice. Device voice is the default. Once configured, custom voice is selectable in the Accessibility dock. Preserve your existing `data/` directory and `.env` credentials when upgrading.

## Configure the AI tutor

1. For Groq, create an API key at https://console.groq.com/keys and set `GROQ_API_KEY` in the `.env` file next to `server.js`. The default model is `llama-3.1-8b-instant`. Set `GROQ_MODEL` to use a different supported model.
2. For OpenAI, create a key at https://platform.openai.com/api-keys, set up API billing for its project, and set `OPENAI_API_KEY`. The default model is `gpt-4o-mini`. If both keys are set, the tutor uses Groq.
3. Restart the server and sign in. Open **AI tutor** from the workspace sidebar and submit a question.

Keep keys in the server environment. The tutor sends the current question and up to six recent exchanges to the selected provider. The conversation stays in the current page session and can be cleared with New chat. AI requests can incur API charges.

## Configure the workspace service directory

Open `public/links.js` and put your application URLs under `services`. The directory is available after signing in via **Service directory** in the workspace. It filters services by account role. Students see education and youth services, teachers see teaching services, and commercial accounts see services such as transport, payment registration, business registration, and ports. Administrators can see the full directory.

Existing URLs are retained. For new services without URLs, selecting the card shows **Link pending** details. Information Hub opens CivicTrack’s resources when its URL is blank.

Keep your existing `.env` and `data/` directory when updating an installation. Those hold your credentials and saved records.
