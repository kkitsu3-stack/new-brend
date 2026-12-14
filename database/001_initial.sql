-- V2.0 PostgreSQL draft migration. Not applied to any database.
-- Apply only in a reviewed development database using a migration role.
BEGIN;
CREATE SCHEMA kitsune;
REVOKE ALL ON SCHEMA kitsune FROM PUBLIC;
CREATE TABLE kitsune.products (
 id text PRIMARY KEY CHECK (id ~ '^[a-z0-9-]+$'), name text NOT NULL,
 category text NOT NULL, description text NOT NULL, published boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE kitsune.variants (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 product_id text NOT NULL REFERENCES kitsune.products(id),
 sku text NOT NULL UNIQUE, size text NOT NULL, color text NOT NULL,
 price_mnt bigint NOT NULL CHECK(price_mnt BETWEEN 1000 AND 10000000),
 active boolean NOT NULL DEFAULT false, UNIQUE(product_id,size,color)
);
CREATE TABLE kitsune.inventory (
 variant_id uuid PRIMARY KEY REFERENCES kitsune.variants(id),
 on_hand integer NOT NULL DEFAULT 0 CHECK(on_hand>=0),
 reserved integer NOT NULL DEFAULT 0 CHECK(reserved>=0 AND reserved<=on_hand),
 updated_at timestamptz NOT NULL DEFAULT now()
);
-- External identity provider subject only; no password hashes or card details.
CREATE TABLE kitsune.customers (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), identity_subject text NOT NULL UNIQUE,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE kitsune.orders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), customer_id uuid NOT NULL REFERENCES kitsune.customers(id),
 idempotency_key text NOT NULL CHECK(length(idempotency_key) BETWEEN 16 AND 128),
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','awaiting_payment','paid','cancelled','fulfilled')),
 currency text NOT NULL DEFAULT 'MNT' CHECK(currency='MNT'),
 subtotal_mnt bigint NOT NULL CHECK(subtotal_mnt>=0),
 shipping_mnt bigint NOT NULL CHECK(shipping_mnt>=0),
 tax_mnt bigint NOT NULL CHECK(tax_mnt>=0),
 total_mnt bigint GENERATED ALWAYS AS (subtotal_mnt+shipping_mnt+tax_mnt) STORED,
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(customer_id,idempotency_key)
);
CREATE TABLE kitsune.order_items (
 order_id uuid NOT NULL REFERENCES kitsune.orders(id),
 variant_id uuid NOT NULL REFERENCES kitsune.variants(id),
 sku_snapshot text NOT NULL, name_snapshot text NOT NULL, size_snapshot text NOT NULL,
 quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 10),
 unit_price_mnt bigint NOT NULL CHECK(unit_price_mnt>=0),
 PRIMARY KEY(order_id,variant_id)
);
CREATE TABLE kitsune.payment_events (
 provider text NOT NULL, event_id text NOT NULL, order_id uuid REFERENCES kitsune.orders(id),
 received_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(provider,event_id)
);
CREATE INDEX orders_customer_created ON kitsune.orders(customer_id,created_at DESC);
CREATE INDEX variants_product ON kitsune.variants(product_id);
REVOKE ALL ON ALL TABLES IN SCHEMA kitsune FROM PUBLIC;
-- No application grants or policies yet: deny access until V2.1 identity and role review.
ALTER TABLE kitsune.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE kitsune.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE kitsune.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE kitsune.payment_events ENABLE ROW LEVEL SECURITY;
COMMIT;
