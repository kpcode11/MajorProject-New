# Online Deployment Guide

Passive Bot Guard packages the built React/Three.js portal (`portal/dist`), the TypeScript browser collector (`sdk/`), the FastAPI scoring service (`backend/`), and the exported ONNX models (`backend/models/`) into a **single multi-stage Docker container** (`Dockerfile`).

Serving both the frontend SPA and API (`/v1/*`, `/portal-api/*`, `/admin/*`) from the **same origin** eliminates cross-origin CORS complexity and preserves `/24` IPv4 (or `/48` IPv6) + `User-Agent` cryptographic nonce context binding (`backend/app/nonce.py`).

---

## 1. Recommended Free Hosting: Hugging Face Spaces (Docker)

Hugging Face Spaces provides **2 vCPU / 16 GB RAM** for free without spinning down every 15 minutes, and automatically exposes a **clean, full-screen standalone domain** (`https://<username>-<space-name>.hf.space`) with no Hugging Face wrapper frame.

### Deploy via Hugging Face CLI (`hf`)

1. **Authenticate once** (uses a Write token from https://huggingface.co/settings/tokens):
   ```powershell
   hf auth login --add-to-git-credential
   hf auth whoami
   ```

2. **Create the Docker Space repository** (replace `<YOUR_HF_USERNAME>`):
   ```powershell
   hf repos create <YOUR_HF_USERNAME>/passive-bot-guard --type space --sdk docker --public --exist-ok
   ```

3. **Configure a production `JWT_SECRET`** (and optional `ADMIN_API_KEY`):
   ```powershell
   $jwt = python -c "import secrets; print(secrets.token_hex(32))"
   hf spaces secrets add <YOUR_HF_USERNAME>/passive-bot-guard --secrets "JWT_SECRET=$jwt"
   ```
   > **Security Console access note:** Leaving `ADMIN_API_KEY` at its default lets public visitors and hackathon judges explore the interactive **Security console** (`/?page=admin`). If you want `/admin/*` restricted in production, also set a secret `ADMIN_API_KEY` via `hf spaces secrets add`.

4. **Push to deploy**:
   ```powershell
   git remote add space https://huggingface.co/spaces/<YOUR_HF_USERNAME>/passive-bot-guard
   git push space HEAD:main
   ```

5. **Monitor build logs and open the live app**:
   ```powershell
   hf spaces logs <YOUR_HF_USERNAME>/passive-bot-guard --build --follow
   ```
   - **Standalone public URL:** `https://<your-hf-username>-passive-bot-guard.hf.space`
   - **Security console URL:** `https://<your-hf-username>-passive-bot-guard.hf.space/?page=admin`
   - **Health check:** `https://<your-hf-username>-passive-bot-guard.hf.space/v1/health`

---

## 2. Local Docker Verification

Before or after pushing, you can build and run the exact production image locally:

```powershell
docker build -t passive-botguard .
docker run --rm -p 7860:7860 -e JWT_SECRET="local-docker-verify-secret" passive-botguard
```

Then visit `http://localhost:7860` and `http://localhost:7860/v1/health`.

---

## 3. Alternative Platforms (Render / Railway / Fly.io)

The same root `Dockerfile` runs unchanged on any container platform because it respects `${PORT:-7860}`:

- **Render / Railway:** Connect your GitHub repository, choose **Docker**, and set `JWT_SECRET` in Environment Variables.
- **Scaling note:** Keep `--workers 1` (single instance) when `STORE_BACKEND=memory` so single-use nonces and step-up challenge IDs share the same in-memory store. To scale horizontally across multiple workers or replicas, set `STORE_BACKEND=redis`, `REDIS_URL`, and a shared PostgreSQL `DATABASE_URL`.
