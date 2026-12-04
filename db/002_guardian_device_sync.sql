BEGIN;

-- The closed pilot keeps the current browser record format intact during import.
CREATE TABLE english_loop.guardian_device_snapshots (
    family_id uuid PRIMARY KEY REFERENCES english_loop.families(id),
    revision integer NOT NULL DEFAULT 1 CHECK (revision > 0),
    state jsonb NOT NULL CHECK (jsonb_typeof(state) = 'object'),
    updated_at timestamptz NOT NULL DEFAULT now()
);

COMMIT;
