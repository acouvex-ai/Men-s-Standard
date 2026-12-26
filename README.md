# Men's Standard

## Frontend (GitHub Pages)
Upload every file to the repo root, then Settings > Pages > deploy from the main branch.
On Android, open the site in Chrome > menu > Install app.

## Backend (Node 20+, any Node host; GitHub Pages cannot run it)
1. Copy `.env.example` to `.env`. Add your key and a model name from Google AI Studio. Never commit `.env`.
2. `ALLOWED_ORIGIN` is scheme and host only, no path: `https://YOURNAME.github.io`
3. Local: `node --env-file=.env server.js`. On a host, set the variables in its dashboard and run `npm start`.
4. In the app: Settings > Backend URL > `https://your-host/api/chat`

To test locally: `python3 -m http.server 8000`, set `ALLOWED_ORIGIN=http://localhost:8000`, backend URL `http://localhost:8787/api/chat`.

## Privacy and limits
- History stays in browser localStorage (not encrypted). Messages go to your backend and Google.
- The backend has no user login. The origin check stops other websites, not scripts, so set a spending limit on your key.
- The rate limit is 20 per minute per connecting IP. Behind a host's proxy, users may share it.
- The app shell works offline; AI replies need a connection.
- Edit `prompts.js` to change personality or modules (redeploy both). Bump `ms-v1` in `sw.js` if old files stick.
