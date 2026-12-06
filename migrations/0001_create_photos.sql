CREATE TABLE photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL,
    alt_text TEXT,
    r2_key TEXT                             -- NULL for seeded/URL-only entries; set for R2 uploads
);