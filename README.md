# ReelGenAI

![CI](https://github.com/neelesh4532/ReelGenAi/actions/workflows/ci.yml/badge.svg)
![License](https://img.shields.io/github/license/neelesh4532/ReelGenAi)
![Node](https://img.shields.io/badge/node-%3E%3D24-brightgreen)

Turn a topic into a finished vertical Instagram Reel: AI writes the script and the voiceover, FFmpeg edits the video (9:16 crop, captions, music), and the app can publish it to Instagram.

![Demo](docs/demo.gif)

[Watch the full demo](https://youtu.be/REPLACE_ME)

## What it does
1. You type a topic. **Gemini** writes a scene-by-scene script as JSON, which is validated with **zod** (invalid output is sent back to the model once to correct itself).
2. You can edit every line of the script.
3. A background worker renders the video: **Gemini text-to-speech** records each scene, footage is picked from a clip library by keyword, and **FFmpeg** crops it to 9:16, adds timed captions and quiet background music.
4. The reel is uploaded to cloud storage and plays in the page.
5. You publish it to Instagram now, or schedule it for later.

There is no AI video-generation model: the video is assembled from existing clips. The AI parts are the script and the voice.

## Architecture
```mermaid
flowchart LR
  UI[React client] -->|REST + JWT| API[Express API]
  API --> DB[(MongoDB Atlas)]
  API -->|enqueue jobs| Q[(Redis / BullMQ)]
  Q --> W[Worker]
  W --> TTS[Gemini text-to-speech]
  W --> LIB[Footage library]
  W --> FF[FFmpeg]
  FF --> V[reel.mp4]
  V --> CL[Cloudinary public URL]
  W -->|publish job| IG[Instagram Graph API]
```

## Tech stack
| Area | Choice |
|---|---|
| Frontend | React, Vite, React Router |
| API | Node.js, Express, Mongoose, zod |
| Data | MongoDB Atlas |
| Background jobs | BullMQ on Redis (separate worker process) |
| AI | Google Gemini (text model for scripts, TTS model for voice) |
| Video | FFmpeg |
| Storage | Cloudinary (public video link) |
| Instagram | Meta "Unified login" (Facebook Login for Business) and the Content Publishing API |
| Quality | ESLint, 50+ unit tests, GitHub Actions (lint, tests, build, Docker images), Dependabot |
| Packaging | Docker and Docker Compose, nginx for the client |

## Quick start with Docker
You need Docker Desktop and three free accounts: Google AI Studio (Gemini key), MongoDB Atlas (a free cluster, with your IP allowed in Network Access) and, optionally, Cloudinary and a Meta developer app.

```bash
git clone https://github.com/neelesh4532/ReelGenAi.git
cd ReelGenAi
cp server/.env.example server/.env     # then fill in the values
mkdir -p server/storage
docker compose up -d --build
docker compose run --rm --no-deps worker node scripts/make-sample-assets.js   # placeholder clips and music
```
Open http://localhost:8080, register, generate a script, edit it and press **Render**.

Replace the placeholder clips with real vertical `.mp4` files in `server/storage/library`, named by what they show (for example `pouring-water-glass.mp4`), because clips are matched to scenes by filename.

## Local development
```bash
docker compose up -d redis
cd server && npm install && npm run dev       # API on :5000
cd server && npm run worker                   # in another terminal
cd client && npm install && npm run dev       # site on :5173
```

## Configuration
Everything is set in `server/.env`; see `server/.env.example` for all settings. The essentials:

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET`, `TOKEN_ENCRYPTION_KEY` | Login tokens, and encryption of stored Instagram tokens |
| `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_TTS_MODEL` | Script and voice generation |
| `STORAGE_PROVIDER`, `CLOUDINARY_*` | `cloudinary` gives the public link needed for preview and publishing |
| `META_APP_ID`, `META_APP_SECRET`, `META_LOGIN_CONFIG_ID`, `INSTAGRAM_REDIRECT_URI` | Instagram connection (optional) |

## Tests and CI
```bash
cd server && npm run lint && npm test
cd client && npm run lint && npm run build
```
CI runs the same checks on every push and pull request, and builds the Docker images from a clean checkout.

## API overview
| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Create an account, log in (JWT) |
| GET | `/api/auth/me` | Current user |
| POST | `/api/scripts` | Generate and save a validated script |
| GET | `/api/projects`, `/api/projects/:id` | List or read your projects |
| PATCH | `/api/projects/:id/script` | Save script edits |
| POST | `/api/projects/:id/render` | Queue a render (returns 202) |
| GET | `/api/projects/:id/status` | Render and publish progress |
| POST, DELETE | `/api/projects/:id/publish` | Publish now or schedule, or cancel a scheduled post |
| GET, DELETE | `/api/instagram/...` | Connect, check or disconnect Instagram |

## Design decisions
- **Queue and worker:** renders take minutes, so the API returns at once and a separate worker process does the job. Jobs retry only on temporary errors; bad credentials, missing footage or an exhausted daily quota fail immediately with a clear message.
- **No double renders or posts:** a project is claimed atomically in MongoDB, and a retried publish job can never post the same video twice.
- **Free-tier resilience:** text-to-speech is paced to the rate limit, cached per line, and retried using the delay the API reports.
- **Swappable providers:** footage (local library, Pixabay, Pexels) and storage (local, Cloudinary) sit behind small interfaces.
- **Scheduled posts:** stored as delayed jobs in Redis. The Instagram container is created when the job runs, because containers expire after 24 hours, and the job refuses to post a different video than the one scheduled.

## Security
- Passwords are bcrypt hashes. API access uses JWT, and every query is scoped to the logged-in user.
- Instagram tokens are encrypted with AES-256-GCM before they are stored, are never returned by the API, and are sent to Meta in a header, never in URLs.
- The OAuth `state` is a short-lived signed token that cannot be used as a login token.
- Rate limiting, input validation on every route, request logs that hide authorization headers and query strings, and a non-root container.

## Limitations
- The Instagram integration runs in Meta's development mode, so it works for accounts added as testers, which for now means my own account.
- Footage comes from a local clip library and is matched by filename, because the stock-footage APIs I tried were unavailable.
- Caption timing is estimated from text length, not word-level audio timestamps.
- Rate limits are kept in memory, which is fine for one server instance.

## Project structure
```
client/    React app (Vite), served by nginx in Docker
server/    Express API, worker, services, tests
  src/routes, src/services, src/queue, src/models, src/middleware
docker-compose.yml        local stack
docker-compose.prod.yml   reference setup with automatic HTTPS (Caddy)
```

## License
MIT