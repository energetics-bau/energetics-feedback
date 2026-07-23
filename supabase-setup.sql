-- Run this in Supabase SQL Editor (supabase.com → Project → SQL Editor)

CREATE TABLE IF NOT EXISTS feedback_submissions (
  id                     UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at             TIMESTAMPTZ DEFAULT NOW(),
  name                   TEXT        NOT NULL,
  datum                  DATE,
  bauvorhaben            TEXT        NOT NULL,
  erfahrung              TEXT,
  kat_kommunikation      TEXT,
  kat_qualitaet          TEXT,
  kat_termintreue        TEXT,
  kat_kostensicherheit   TEXT,
  kat_beratung           TEXT,
  gefallen               TEXT,
  besser                 TEXT,
  empfehlung             TEXT,
  freitext               TEXT,
  einwilligung_marketing BOOLEAN     DEFAULT FALSE,
  nennung                TEXT,
  ds_ort                 TEXT,
  ds_unterschrift        TEXT
);

-- Block all public access; only service_role key (used in API) can read/write
ALTER TABLE feedback_submissions ENABLE ROW LEVEL SECURITY;
