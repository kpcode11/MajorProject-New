# syntax=docker/dockerfile:1
# --- Stage 1: Build TypeScript SDK & React/Three.js Portal ---
FROM node:20-alpine AS frontend
WORKDIR /build
ENV NODE_OPTIONS="--max-old-space-size=1536"

COPY sdk/package.json sdk/package-lock.json ./sdk/
RUN cd sdk && npm ci --no-fund --no-audit
COPY sdk ./sdk
RUN cd sdk && npm run build

COPY portal/package.json portal/package-lock.json ./portal/
RUN cd portal && npm ci --no-fund --no-audit
COPY portal ./portal
RUN cd portal && npm run build

# --- Stage 2: FastAPI + ONNX Runtime + Built Portal SPA ---
FROM python:3.11-slim
WORKDIR /app

RUN apt-get update \
 && apt-get install -y --no-install-recommends libgomp1 \
 && rm -rf /var/lib/apt/lists/* \
 && useradd -m -u 1000 appuser

COPY ml/pyproject.toml ./ml/pyproject.toml
COPY ml/src ./ml/src
COPY backend ./backend
COPY results/system/sim_runs.jsonl ./results/system/sim_runs.jsonl
COPY --from=frontend /build/portal/dist ./portal/dist

RUN pip install --no-cache-dir -e ./backend \
 && pip install --no-cache-dir --no-deps -e ./ml \
 && chown -R appuser:appuser /app

USER appuser

ENV STORE_BACKEND=memory \
    DATABASE_URL=sqlite:////tmp/botguard.db \
    STORE_FEATURES_IN_DB=true \
    PROTECTION_MODE=passive \
    MODELS_DIR=/app/backend/models \
    RULES_CONFIG_FILE=/app/backend/config/rules.yaml \
    POLICY_CONFIG_FILE=/app/backend/config/policy.yaml \
    PORTAL_DIST_DIR=/app/portal/dist \
    PORT=7860

EXPOSE 7860

CMD ["sh", "-c", "cd /app/backend && uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-7860} --workers 1 --proxy-headers"]
