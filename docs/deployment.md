# Online Deployment Guide

Passive Bot Guard packages the built React/Three.js portal (`portal/dist`), the TypeScript browser collector (`sdk/`), the FastAPI scoring service (`backend/`), and the exported ONNX models (`backend/models/`) into a **single multi-stage Docker container** (`Dockerfile`).

Serving both the frontend SPA and API (`/v1/*`, `/portal-api/*`, `/admin/*`) from the **same origin** eliminates cross-origin CORS complexity and preserves `/24` IPv4 (or `/48` IPv6) + `User-Agent` cryptographic nonce context binding (`backend/app/nonce.py`).

---

## 1. Recommended Free Hosting: Render (Free Docker Web Service — No Credit Card)

Render provides **750 free instance hours/month** (enough to run one web service all month) and deploys directly from your GitHub repository using the root `Dockerfile` and `render.yaml`.

### Step-by-Step Deployment

1. **Push your branch to GitHub**:
   ```powershell
   git push origin deploy
   ```
   *(Or merge `deploy` into `main` via Pull Request on GitHub so `main` auto-deploys on every commit.)*

2. **Create the Web Service on Render**:
   - Sign in at https://dashboard.render.com with your **GitHub** account.
   - Click **New +** → **Web Service** → select your `MajorProject` repository.
   - Configure:
     - **Name:** `passive-bot-guard`
     - **Branch:** `deploy` *(or `main` once merged)*
     - **Language / Runtime:** **Docker**
     - **Instance Type:** **Free ($0/month)**
   - Under **Environment Variables**, add:
     - `JWT_SECRET` = *(paste output of `python -c "import secrets; print(secrets.token_hex(32))"`)*
     - *(Optional)* Under **Advanced** → **Health Check Path**: `/v1/health`
   - Click **Deploy Web Service**.

   > **Security Console access note:** Leaving `ADMIN_API_KEY` unset keeps the demo default so visitors and judges can freely explore the interactive **Security console** (`/?page=admin`). Add a custom `ADMIN_API_KEY` environment variable in Render if you want `/admin/*` restricted.

3. **Open Your Live Public URL**:
   Once the Docker build finishes (~3–4 minutes), your app is live at:
   - **Public Portal & 3D Telemetry Overview:** `https://passive-bot-guard.onrender.com`
   - **Security Console:** `https://passive-bot-guard.onrender.com/?page=admin`
   - **Health Check:** `https://passive-bot-guard.onrender.com/v1/health`

4. **(Optional) Prevent Free-Tier Cold Starts (Keep Warm 24/7)**:
   Render's free tier spins down after 15 minutes of inactivity (~45s wake-up on the next visit), while giving 750 free hours/month (31.25 days). To keep it instant 24/7 for judges or portfolio visitors, point a free uptime monitor (such as https://uptimerobot.com or https://cron-job.org) at `GET https://passive-bot-guard.onrender.com/v1/health` every **14 minutes**.

---

## 2. Local Docker Verification

You can build and run the exact production container locally at any time:

```powershell
docker build -t passive-botguard .
docker run --rm -p 7860:7860 -e JWT_SECRET="local-docker-verify-secret" passive-botguard
```

Then visit `http://localhost:7860` and `http://localhost:7860/v1/health`.

---

## 3. Other Container Platforms (Railway / Fly.io / Hugging Face Spaces PRO)

The same root `Dockerfile` runs unchanged on any container platform because it binds to `${PORT:-7860}` as non-root `UID 1000`:

- **Railway / Fly.io:** Connect the GitHub repository, set `JWT_SECRET`, and deploy via `Dockerfile`.
- **Hugging Face Spaces:** Note that Hugging Face now requires a paid **PRO** subscription to host Docker Spaces (`402 Payment Required` on free accounts).
- **Horizontal Scaling:** Keep `--workers 1` (single replica) when `STORE_BACKEND=memory` so single-use nonces and step-up challenge IDs share the same in-memory store. For multi-worker or multi-replica scaling, configure `STORE_BACKEND=redis`, `REDIS_URL`, and a PostgreSQL `DATABASE_URL`.
