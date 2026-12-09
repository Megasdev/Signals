-- SIGNALS (SGL) — Drop 01 Supply Chain & Operations Schema (SQLite 3)

CREATE TABLE IF NOT EXISTS supplier_favorites (
    supplier_id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS supplier_notes (
    supplier_id TEXT PRIMARY KEY,
    note TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS checklist_progress (
    item_id TEXT PRIMARY KEY,
    completed INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS active_simulation (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    qty INTEGER NOT NULL,
    blank REAL NOT NULL,
    print_cost REAL NOT NULL,
    tag_cost REAL NOT NULL,
    pack_cost REAL NOT NULL,
    freight REAL NOT NULL,
    sell_price REAL NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS saved_simulations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    label TEXT NOT NULL,
    qty INTEGER NOT NULL,
    unit_cost REAL NOT NULL,
    total_invest REAL NOT NULL,
    sell_price REAL NOT NULL,
    margin_pct REAL NOT NULL,
    breakeven_units INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
