-- Proposed migration, NOT applied. Physical authenticity is not established by a QR match.
BEGIN;
CREATE TABLE kitsune.product_passports (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), serial text UNIQUE NOT NULL CHECK(serial ~ '^[A-Z0-9-]{8,40}$'), variant_id uuid NOT NULL REFERENCES kitsune.variants(id), batch_code text, factory_name text, country_code text, material_description text, manufactured_at date, state text NOT NULL DEFAULT 'draft' CHECK(state IN ('draft','issued','revoked')), issued_at timestamptz, created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE kitsune.product_passports ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON kitsune.product_passports FROM PUBLIC;
COMMIT;
