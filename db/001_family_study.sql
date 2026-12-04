BEGIN;

CREATE SCHEMA english_loop;
-- A new private schema has no PUBLIC grants. Verify this on managed PostgreSQL
-- providers where explicit GRANT and REVOKE are restricted.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_namespace n
        CROSS JOIN LATERAL aclexplode(coalesce(n.nspacl, acldefault('n', n.nspowner))) a
        WHERE n.nspname = 'english_loop' AND a.grantee = 0
    ) THEN
        RAISE EXCEPTION 'English Loop schema must be private';
    END IF;
END;
$$;
SET LOCAL search_path = english_loop, pg_catalog;

CREATE TABLE families (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    guardian_subject text NOT NULL UNIQUE CHECK (length(guardian_subject) BETWEEN 1 AND 255),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE students (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id uuid NOT NULL REFERENCES families(id),
    nickname text NOT NULL CHECK (length(btrim(nickname)) BETWEEN 1 AND 24),
    theme text NOT NULL DEFAULT 'indigo',
    UNIQUE (family_id, nickname)
);

CREATE TABLE daily_writing (
    student_id uuid NOT NULL REFERENCES students(id),
    study_date date NOT NULL,
    draft text NOT NULL CHECK (length(draft) BETWEEN 1 AND 650),
    feedback jsonb NOT NULL CHECK (jsonb_typeof(feedback) = 'object'),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (student_id, study_date)
);

CREATE TABLE course_sessions (
    student_id uuid NOT NULL REFERENCES students(id),
    course_id text NOT NULL,
    lesson_number integer NOT NULL CHECK (lesson_number > 0),
    study_date date NOT NULL,
    draft text NOT NULL CHECK (length(draft) BETWEEN 1 AND 650),
    feedback jsonb NOT NULL CHECK (jsonb_typeof(feedback) = 'object'),
    recall jsonb CHECK (jsonb_typeof(recall) = 'object'),
    PRIMARY KEY (student_id, course_id, lesson_number)
);

CREATE TABLE reward_entries (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id uuid NOT NULL REFERENCES students(id),
    study_date date NOT NULL,
    kind text NOT NULL,
    reference text NOT NULL DEFAULT '',
    amount integer NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (
        (kind = 'writing' AND amount = 500 AND reference = '') OR
        (kind = 'reading' AND amount = 500 AND reference = '') OR
        (kind = 'memory' AND amount = 1500 AND reference = '') OR
        (kind = 'hint' AND amount = -100 AND reference <> '') OR
        (kind = 'payout' AND amount < 0 AND reference <> '') OR
        (kind = 'opening' AND amount > 0 AND reference = '') OR
        (kind = 'legacy_preview' AND amount = 500 AND reference = '')
    )
);

CREATE UNIQUE INDEX daily_reward_once
    ON reward_entries (student_id, study_date, kind, reference)
    WHERE kind NOT IN ('payout', 'opening');

CREATE UNIQUE INDEX payout_once
    ON reward_entries (student_id, reference)
    WHERE kind = 'payout';

CREATE UNIQUE INDEX opening_once
    ON reward_entries (student_id)
    WHERE kind = 'opening';

CREATE INDEX reward_entries_student ON reward_entries (student_id);

-- Serialize wallet changes even when two devices act at the same time.
CREATE FUNCTION lock_student_wallet() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, english_loop AS $$
BEGIN
    PERFORM 1 FROM students WHERE id = NEW.student_id FOR UPDATE;
    RETURN NEW;
END;
$$;

CREATE TRIGGER serialize_wallet_writes
    BEFORE INSERT ON reward_entries
    FOR EACH ROW EXECUTE FUNCTION lock_student_wallet();

-- The application supplies this identity only after verifying the guardian session.
CREATE FUNCTION confirm_guardian_mission(guardian text, student uuid, mission text)
RETURNS boolean
LANGUAGE plpgsql SET search_path = pg_catalog, english_loop AS $$
DECLARE
    credited_amount integer;
    kst_date date := (statement_timestamp() AT TIME ZONE 'Asia/Seoul')::date;
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM students s JOIN families f ON f.id = s.family_id
        WHERE s.id = student AND f.guardian_subject = guardian
    ) THEN
        RAISE EXCEPTION 'Guardian does not own this student' USING ERRCODE = '42501';
    END IF;

    CASE mission
        WHEN 'reading' THEN credited_amount := 500;
        WHEN 'memory' THEN credited_amount := 1500;
        ELSE RAISE EXCEPTION 'Invalid guardian mission' USING ERRCODE = '22023';
    END CASE;

    INSERT INTO reward_entries (student_id, study_date, kind, amount)
    VALUES (student, kst_date, mission, credited_amount)
    ON CONFLICT DO NOTHING;
    RETURN FOUND;
END;
$$;

-- Call with the guardian subject from a verified server session.
-- This records a transfer already made by the guardian.
CREATE FUNCTION record_guardian_payout(
    guardian text, student uuid, expected_amount integer, request_id uuid
) RETURNS integer
LANGUAGE plpgsql SET search_path = pg_catalog, english_loop AS $$
DECLARE
    balance bigint;
    previous_amount integer;
    kst_date date := (statement_timestamp() AT TIME ZONE 'Asia/Seoul')::date;
BEGIN
    PERFORM 1 FROM students s JOIN families f ON f.id = s.family_id
    WHERE s.id = student AND f.guardian_subject = guardian
    FOR UPDATE OF s;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Guardian does not own this student' USING ERRCODE = '42501';
    END IF;

    IF expected_amount IS NULL OR expected_amount <= 0 OR request_id IS NULL THEN
        RAISE EXCEPTION 'Invalid payout amount or request ID' USING ERRCODE = '22023';
    END IF;

    SELECT -amount INTO previous_amount FROM reward_entries
    WHERE student_id = student AND kind = 'payout' AND reference = request_id::text;
    IF FOUND THEN
        IF previous_amount <> expected_amount THEN
            RAISE EXCEPTION 'Payout request already used' USING ERRCODE = '22023';
        END IF;
        RETURN previous_amount;
    END IF;

    SELECT coalesce(sum(amount), 0) INTO balance FROM reward_entries
    WHERE student_id = student;
    IF balance <> expected_amount THEN
        RAISE EXCEPTION 'Wallet balance changed' USING ERRCODE = '22023';
    END IF;

    INSERT INTO reward_entries (student_id, study_date, kind, reference, amount)
    VALUES (student, kst_date, 'payout', request_id::text, -expected_amount);
    RETURN expected_amount;
END;
$$;


COMMIT;
