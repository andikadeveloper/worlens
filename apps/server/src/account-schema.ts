// One-time provisioning by an administrator. The service never runs DDL.
if (import.meta.main)
  process.stdout.write(`
BEGIN;
DO $$ BEGIN
  IF current_database() <> 'worlens_accounts' THEN RAISE EXCEPTION 'Wrong database'; END IF;
END $$;
REVOKE ALL ON DATABASE worlens_accounts FROM PUBLIC;
REVOKE ALL ON SCHEMA public FROM PUBLIC;
CREATE ROLE wl_account LOGIN;
CREATE SCHEMA accounts;
REVOKE ALL ON SCHEMA accounts FROM PUBLIC;
CREATE TABLE accounts.profiles (
  owner bytea PRIMARY KEY CHECK (octet_length(owner) = 32),
  version bigint NOT NULL UNIQUE CHECK (version BETWEEN 1 AND 9007199254740991),
  profile jsonb NOT NULL CHECK (jsonb_typeof(profile) = 'object')
);
GRANT CONNECT ON DATABASE worlens_accounts TO wl_account;
GRANT USAGE ON SCHEMA accounts TO wl_account;
GRANT SELECT, INSERT, DELETE, UPDATE(version, profile) ON accounts.profiles TO wl_account;
COMMIT;
`)
