# PolyChat

A language-exchange app: sign up, say which language you speak and which one you want to learn, find other learners, become friends, then chat and start video calls.

**Live demo:** https://abdullah-polychat.vercel.app

**Demo video:** https://www.linkedin.com/posts/abdullah-ragabb_polychat-the-complete-chat-video-calling-ugcPost-7407839545767014400-5Lgi

> The backend runs on a free Render instance. After some idle time the first request can take 20 to 30 seconds while it wakes up. If login seems stuck, wait a moment and try again.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Screenshots

<img width="720" alt="PolyChat screenshot 1" src="https://github.com/user-attachments/assets/2383b575-37bf-4241-b772-f0f4da95b537" />

<img width="720" alt="PolyChat screenshot 2" src="https://github.com/user-attachments/assets/c23e3803-42d5-4777-b524-3e5f0f57d985" />

<img width="720" alt="PolyChat screenshot 3" src="https://github.com/user-attachments/assets/955b7542-8382-4cfa-bdf6-f0a615efbdff" />

<img width="720" alt="PolyChat screenshot 4" src="https://github.com/user-attachments/assets/d0b934f7-64ec-4598-bc29-0f9b605cb0a0" />

<img width="720" alt="PolyChat screenshot 5" src="https://github.com/user-attachments/assets/0c47bc1f-ef4c-49bc-9e3e-06aac21f33d1" />

<img width="720" alt="PolyChat screenshot 6" src="https://github.com/user-attachments/assets/b5e50f7a-4b43-4d6a-a7d7-b4ec79f692c1" />

## Features

- **Accounts:** sign up and log in with email and password. Passwords are hashed with bcrypt, the session is a JWT in an httpOnly cookie.
- **Onboarding:** pick your native language, the language you are learning, a bio, a location and an avatar.
- **Meet learners:** browse other onboarded users and send friend requests.
- **Friend requests:** accept incoming requests in the Notifications page and see when your requests were accepted.
- **Chat:** one-to-one messaging between friends, powered by [Stream Chat](https://getstream.io/chat/) (message history, threads, typing indicators and reactions come from the Stream Chat React components).
- **Video calls:** start a call from a chat. The call link is sent in the conversation and opens a [Stream Video](https://getstream.io/video/) call.
- **Profile:** edit your name, bio, location and avatar.
- **Themes:** 32 DaisyUI themes, saved in the browser.
- **Responsive:** works on phones (sidebar becomes a slide-in menu).

## Tech stack

| Part | Tools |
| --- | --- |
| Frontend | React 19, Vite, React Router 7, TanStack Query, Zustand (theme), Tailwind CSS, DaisyUI, Stream Chat React, Stream Video React SDK |
| Backend | Node.js, Express, MongoDB with Mongoose, JWT, bcryptjs, helmet, express-rate-limit |
| Hosting | Vercel (frontend), Render (backend), MongoDB Atlas |

Real-time messaging and calls run through Stream's WebSocket and WebRTC services. The Express API handles accounts, friends and Stream tokens.

## Security notes

- Passwords are never returned by the API (the user model strips them on serialization).
- Only the fields you are allowed to edit are saved on onboarding and profile updates.
- CORS only allows the frontend origins in `backend/src/server.js` (plus `CLIENT_URL`).
- Login and signup are rate limited, request bodies are size limited, ids are validated.
- Secrets are only read from environment variables and are never logged.

## Project structure

```
backend/
  src/
    controllers/   auth, users and friends, Stream token
    middleware/    auth, rate limit, id validation
    models/        User, FriendRequest
    routes/
    lib/           database, Stream client, cookie options
    server.js
frontend/
  src/
    pages/         Home, Login, SignUp, Onboarding, Chat, Call, Friends, Notifications, Profile
    components/    Layout, Navbar, Sidebar, cards, loaders
    hooks/ lib/ store/ constants/
```

## Run it locally

You need Node.js 18+, a MongoDB database (local or Atlas) and a free Stream account for the API key and secret.

```bash
git clone https://github.com/AbdullahRagaab/Fullstack-Chat-Video-Calling-Platform.git
cd Fullstack-Chat-Video-Calling-Platform

# backend
cd backend
cp .env.example .env     # then fill in the values
npm install
npm run dev              # http://localhost:5001

# frontend (new terminal)
cd frontend
cp .env.example .env     # VITE_API_URL=http://localhost:5001 and your Stream API key
npm install
npm run dev              # http://localhost:5173
```

### Environment variables

Backend (`backend/.env`):

| Name | Purpose |
| --- | --- |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET_KEY` | long random string used to sign login tokens |
| `STREAM_API_KEY`, `STREAM_API_SECRET` | from your Stream dashboard |
| `PORT` | optional, default 5001 |
| `CLIENT_URL` | optional, extra allowed frontend origins (comma separated) |

Frontend (`frontend/.env`):

| Name | Purpose |
| --- | --- |
| `VITE_API_URL` | backend origin, for example `http://localhost:5001` |
| `VITE_STREAM_API_KEY` | Stream API key (public) |

The server stops at startup with a clear message if a required backend variable is missing.

## Deployment

- **Backend (Render):** root `backend`, build `npm install`, start `npm start`, set `NODE_ENV=production` and the variables above. In production the auth cookie is `SameSite=None; Secure`, so the frontend and API can live on different domains.
- **Frontend (Vercel):** root `frontend`, set `VITE_API_URL` and `VITE_STREAM_API_KEY`. `frontend/vercel.json` rewrites all paths to `index.html` so refreshing a page like `/login` works.

## Known limitations

- Chat is one-to-one only, there are no group chats or group calls.
- No automated tests yet.
- The friend list only shows people who accepted a request, there is no "remove friend" yet.

## License

MIT, see [LICENSE](LICENSE).
