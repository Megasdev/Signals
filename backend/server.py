#!/usr/bin/env python3
"""
SIGNALS (SGL) — Street Supply Chain & Operations API (Drop 01)
Multi-threaded Python 3 + SQLite 3 REST Backend
"""

from __future__ import annotations

import json
import sqlite3
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "signals_sgl.db"
SCHEMA_PATH = BASE_DIR / "schema.sql"


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, timeout=10.0)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    schema_sql = SCHEMA_PATH.read_text(encoding="utf-8")
    with get_connection() as conn:
        conn.executescript(schema_sql)
        cur = conn.execute("SELECT COUNT(*) AS cnt FROM supplier_favorites")
        if cur.fetchone()["cnt"] == 0:
            # Seed initial flagship Drop 01 route picks
            for sid in ("indice-malhas-bras", "ponto-da-estampa-bras", "tag-id-solutions", "ss-embalagens-bras"):
                conn.execute(
                    "INSERT OR IGNORE INTO supplier_favorites (supplier_id) VALUES (?)",
                    (sid,),
                )
        conn.commit()


class SignalsApiHandler(BaseHTTPRequestHandler):
    server_version = "SignalsSGLBackend/2.0"

    def log_message(self, fmt: str, *args) -> None:
        # Clean concise stdout logging
        print(f"[SGL-API] {self.command} {self.path} -> {fmt % args}")

    def _send_json(self, payload: dict | list, status: int = HTTPStatus.OK) -> None:
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(raw)

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        body = self.rfile.read(length).decode("utf-8")
        return json.loads(body) if body else {}

    def do_OPTIONS(self) -> None:
        self.send_response(HTTPStatus.NO_CONTENT)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/health":
            self._send_json({
                "status": "online",
                "brand": "SIGNALS (SGL)",
                "engine": "Python 3.12 + SQLite 3",
                "base": "Grajaú 048 - Zona Sul SP",
            })
            return

        if path == "/api/workspace":
            with get_connection() as conn:
                favs = [
                    r["supplier_id"]
                    for r in conn.execute("SELECT supplier_id FROM supplier_favorites ORDER BY created_at ASC")
                ]
                notes = {
                    r["supplier_id"]: r["note"]
                    for r in conn.execute("SELECT supplier_id, note FROM supplier_notes")
                }
                checklist = {
                    r["item_id"]: bool(r["completed"])
                    for r in conn.execute("SELECT item_id, completed FROM checklist_progress")
                }
                sim_row = conn.execute("SELECT * FROM active_simulation WHERE id = 1").fetchone()
                active_sim = None
                if sim_row:
                    active_sim = {
                        "qty": sim_row["qty"],
                        "blank": sim_row["blank"],
                        "print": sim_row["print_cost"],
                        "tag": sim_row["tag_cost"],
                        "pack": sim_row["pack_cost"],
                        "freight": sim_row["freight"],
                        "price": sim_row["sell_price"],
                    }
                saved_sims = [
                    dict(r)
                    for r in conn.execute(
                        "SELECT id, label, qty, unit_cost, total_invest, sell_price, margin_pct, breakeven_units, created_at "
                        "FROM saved_simulations ORDER BY id DESC LIMIT 12"
                    )
                ]
            self._send_json({
                "favorites": favs,
                "notes": notes,
                "checklist": checklist,
                "activeSim": active_sim,
                "savedSimulations": saved_sims,
            })
            return

        self._send_json({"error": "Not found"}, status=HTTPStatus.NOT_FOUND)

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path
        data = self._read_json()

        with get_connection() as conn:
            if path == "/api/favorites/toggle":
                sid = str(data.get("supplierId", "")).strip()
                if not sid:
                    self._send_json({"error": "supplierId required"}, status=HTTPStatus.BAD_REQUEST)
                    return
                exists = conn.execute(
                    "SELECT 1 FROM supplier_favorites WHERE supplier_id = ?", (sid,)
                ).fetchone()
                if exists:
                    conn.execute("DELETE FROM supplier_favorites WHERE supplier_id = ?", (sid,))
                else:
                    conn.execute("INSERT INTO supplier_favorites (supplier_id) VALUES (?)", (sid,))
                conn.commit()
                favs = [r["supplier_id"] for r in conn.execute("SELECT supplier_id FROM supplier_favorites")]
                self._send_json({"favorites": favs})
                return

            if path == "/api/notes":
                sid = str(data.get("supplierId", "")).strip()
                note = str(data.get("note", "")).strip()
                if not sid:
                    self._send_json({"error": "supplierId required"}, status=HTTPStatus.BAD_REQUEST)
                    return
                if note:
                    conn.execute(
                        "INSERT INTO supplier_notes (supplier_id, note, updated_at) VALUES (?, ?, datetime('now')) "
                        "ON CONFLICT(supplier_id) DO UPDATE SET note = excluded.note, updated_at = datetime('now')",
                        (sid, note),
                    )
                else:
                    conn.execute("DELETE FROM supplier_notes WHERE supplier_id = ?", (sid,))
                conn.commit()
                self._send_json({"ok": True, "supplierId": sid, "note": note})
                return

            if path == "/api/checklist/toggle":
                item_id = str(data.get("itemId", "")).strip()
                completed = 1 if data.get("completed") else 0
                if not item_id:
                    self._send_json({"error": "itemId required"}, status=HTTPStatus.BAD_REQUEST)
                    return
                conn.execute(
                    "INSERT INTO checklist_progress (item_id, completed, updated_at) VALUES (?, ?, datetime('now')) "
                    "ON CONFLICT(item_id) DO UPDATE SET completed = excluded.completed, updated_at = datetime('now')",
                    (item_id, completed),
                )
                conn.commit()
                self._send_json({"ok": True, "itemId": item_id, "completed": bool(completed)})
                return

            if path == "/api/checklist/reset":
                conn.execute("DELETE FROM checklist_progress")
                conn.commit()
                self._send_json({"ok": True})
                return

            if path == "/api/simulations/active":
                conn.execute(
                    "INSERT INTO active_simulation (id, qty, blank, print_cost, tag_cost, pack_cost, freight, sell_price, updated_at) "
                    "VALUES (1, ?, ?, ?, ?, ?, ?, ?, datetime('now')) "
                    "ON CONFLICT(id) DO UPDATE SET "
                    "qty = excluded.qty, blank = excluded.blank, print_cost = excluded.print_cost, "
                    "tag_cost = excluded.tag_cost, pack_cost = excluded.pack_cost, freight = excluded.freight, "
                    "sell_price = excluded.sell_price, updated_at = datetime('now')",
                    (
                        int(data.get("qty", 20)),
                        float(data.get("blank", 31.9)),
                        float(data.get("print", 9.5)),
                        float(data.get("tag", 0.75)),
                        float(data.get("pack", 2.35)),
                        float(data.get("freight", 45.0)),
                        float(data.get("price", 119.9)),
                    ),
                )
                conn.commit()
                self._send_json({"ok": True})
                return

            if path == "/api/simulations/save":
                label = str(data.get("label", "Cenário Drop 01")).strip()[:60] or "Cenário Drop 01"
                conn.execute(
                    "INSERT INTO saved_simulations (label, qty, unit_cost, total_invest, sell_price, margin_pct, breakeven_units) "
                    "VALUES (?, ?, ?, ?, ?, ?, ?)",
                    (
                        label,
                        int(data.get("qty", 20)),
                        float(data.get("unitCost", 46.75)),
                        float(data.get("totalInvest", 935.0)),
                        float(data.get("sellPrice", 119.9)),
                        float(data.get("marginPct", 61.0)),
                        int(data.get("breakevenUnits", 8)),
                    ),
                )
                conn.commit()
                saved_sims = [
                    dict(r)
                    for r in conn.execute(
                        "SELECT id, label, qty, unit_cost, total_invest, sell_price, margin_pct, breakeven_units, created_at "
                        "FROM saved_simulations ORDER BY id DESC LIMIT 12"
                    )
                ]
                self._send_json({"savedSimulations": saved_sims}, status=HTTPStatus.CREATED)
                return

        self._send_json({"error": "Not found"}, status=HTTPStatus.NOT_FOUND)

    def do_DELETE(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/api/simulations":
            qs = parse_qs(parsed.query)
            sim_id = qs.get("id", [""])[0]
            with get_connection() as conn:
                if sim_id.isdigit():
                    conn.execute("DELETE FROM saved_simulations WHERE id = ?", (int(sim_id),))
                else:
                    conn.execute("DELETE FROM saved_simulations")
                conn.commit()
                saved_sims = [
                    dict(r)
                    for r in conn.execute(
                        "SELECT id, label, qty, unit_cost, total_invest, sell_price, margin_pct, breakeven_units, created_at "
                        "FROM saved_simulations ORDER BY id DESC LIMIT 12"
                    )
                ]
            self._send_json({"savedSimulations": saved_sims})
            return

        self._send_json({"error": "Not found"}, status=HTTPStatus.NOT_FOUND)


def main() -> None:
    init_db()
    server = ThreadingHTTPServer(("127.0.0.1", 8000), SignalsApiHandler)
    print("[SGL-API] SIGNALS (SGL) Python 3 + SQLite Server running on http://127.0.0.1:8000")
    server.serve_forever()


if __name__ == "__main__":
    main()
