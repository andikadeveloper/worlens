-- Dedicated database and cluster only. Keep role bootstrap out of application processes.
\getenv reader WL_READER_PASSWORD
\getenv writer WL_WRITER_PASSWORD
BEGIN;
SET LOCAL lock_timeout = '10s';
SELECT pg_advisory_xact_lock(17741);
CREATE EXTENSION IF NOT EXISTS postgis;
REVOKE ALL ON DATABASE worlens FROM PUBLIC;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
SET LOCAL password_encryption = 'scram-sha-256';
DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='atlas_reader') THEN
    CREATE ROLE atlas_reader LOGIN;
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='atlas_writer') THEN
    CREATE ROLE atlas_writer LOGIN;
  END IF;
END $$;
ALTER ROLE atlas_reader PASSWORD :'reader';
ALTER ROLE atlas_writer PASSWORD :'writer';
GRANT CONNECT ON DATABASE worlens TO atlas_reader, atlas_writer;
CREATE SCHEMA IF NOT EXISTS live;
GRANT USAGE ON SCHEMA live TO atlas_reader, atlas_writer;
CREATE TABLE IF NOT EXISTS live.migrations (version integer PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now());
SELECT NOT EXISTS (SELECT FROM live.migrations WHERE version=1) AS pending \gset
\if :pending
  \ir 001-publications.sql
  INSERT INTO live.migrations(version) VALUES (1);
\endif
SELECT NOT EXISTS (SELECT FROM live.migrations WHERE version=2) AS pending \gset
\if :pending
  \ir 002-feeds.sql
  INSERT INTO live.migrations(version) VALUES (2);
\endif
COMMIT;
