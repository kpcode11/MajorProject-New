"""Tests for single-container production static portal serving in FastAPI (P10-16)."""

from __future__ import annotations

import dataclasses
from pathlib import Path

from fastapi.testclient import TestClient

from app.config import load_settings
from app.db import DatabaseManager
from app.main import create_app
from app.store import InMemoryStore


def _make_test_db(tmp_path: Path) -> DatabaseManager:
    db_file = tmp_path / "static_test.db"
    return DatabaseManager(f"sqlite:///{db_file.as_posix()}")


def test_serves_built_portal_spa_and_preserves_api_routes(tmp_path: Path) -> None:
    dist_dir = tmp_path / "dist"
    assets_dir = dist_dir / "assets"
    assets_dir.mkdir(parents=True)
    (dist_dir / "index.html").write_text(
        "<!doctype html><html><body>Passive Bot Guard Portal</body></html>",
        encoding="utf-8",
    )
    (assets_dir / "app.js").write_text("console.log('botguard');", encoding="utf-8")

    cfg = dataclasses.replace(load_settings(), store_backend="memory")
    app = create_app(
        settings=cfg,
        store=InMemoryStore(),
        db=_make_test_db(tmp_path),
        portal_dist_dir=dist_dir,
    )

    with TestClient(app) as client:
        root_resp = client.get("/")
        assert root_resp.status_code == 200
        assert "Passive Bot Guard Portal" in root_resp.text

        admin_query_resp = client.get("/?page=admin")
        assert admin_query_resp.status_code == 200
        assert "Passive Bot Guard Portal" in admin_query_resp.text

        asset_resp = client.get("/assets/app.js")
        assert asset_resp.status_code == 200
        assert "botguard" in asset_resp.text

        health_resp = client.get("/v1/health")
        assert health_resp.status_code == 200
        assert health_resp.json()["status"] == "ok"


def test_skips_static_mount_when_portal_dist_absent(tmp_path: Path) -> None:
    missing_dist = tmp_path / "nonexistent_dist"
    cfg = dataclasses.replace(load_settings(), store_backend="memory")
    app = create_app(
        settings=cfg,
        store=InMemoryStore(),
        db=_make_test_db(tmp_path),
        portal_dist_dir=missing_dist,
    )

    with TestClient(app) as client:
        root_resp = client.get("/")
        assert root_resp.status_code == 404

        health_resp = client.get("/v1/health")
        assert health_resp.status_code == 200
