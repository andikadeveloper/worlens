CREATE TABLE live.releases (
  digest text PRIMARY KEY CHECK (digest ~ '^[0-9a-f]{64}$'),
  published_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  checked_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE TABLE live.state (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  active text REFERENCES live.releases,
  previous text REFERENCES live.releases,
  activated_at timestamptz,
  attempted_at timestamptz,
  failed boolean NOT NULL DEFAULT false,
  paused boolean NOT NULL DEFAULT false,
  CHECK (active <> previous)
);
INSERT INTO live.state DEFAULT VALUES;
CREATE TABLE live.topics (
  digest text REFERENCES live.releases ON DELETE CASCADE,
  id text CHECK (id ~ '^[a-z0-9-]{1,64}$'),
  metadata jsonb NOT NULL CHECK (metadata->'id' IS NOT DISTINCT FROM to_jsonb(id)),
  PRIMARY KEY (digest,id)
);
CREATE TABLE live.countries (
  digest text REFERENCES live.releases ON DELETE CASCADE,
  id text CHECK (id ~ '^[A-Z]{3}$' AND id <> 'WLD'),
  name text NOT NULL,
  center geography(Point,4326) NOT NULL,
  PRIMARY KEY (digest,id)
);
CREATE TABLE live.observations (
  digest text,
  topic text,
  country text CHECK (country ~ '^[A-Z]{3}$'),
  year text CHECK (year ~ '^[0-9]{4}$'),
  value double precision NOT NULL CHECK (value > '-Infinity' AND value < 'Infinity'),
  low double precision,
  high double precision,
  PRIMARY KEY (digest,topic,country,year),
  FOREIGN KEY (digest,topic) REFERENCES live.topics ON DELETE CASCADE,
  CHECK ((low IS NULL AND high IS NULL) OR
         (low IS NOT NULL AND high IS NOT NULL AND
          low > '-Infinity' AND low <= value AND value <= high AND high < 'Infinity'))
);
-- The public credential can see only the active generation, even during a replacement.
CREATE VIEW live.current_release AS
  SELECT digest,published_at,checked_at,activated_at,attempted_at,failed,paused
  FROM live.state JOIN live.releases ON digest=active;
CREATE VIEW live.current_topics AS SELECT t.* FROM live.topics t JOIN live.state ON active=digest;
CREATE VIEW live.current_countries AS SELECT c.* FROM live.countries c JOIN live.state ON active=digest;
CREATE VIEW live.current_observations AS SELECT o.* FROM live.observations o JOIN live.state ON active=digest;
GRANT SELECT ON live.current_release, live.current_topics, live.current_countries, live.current_observations TO atlas_reader;
GRANT SELECT, INSERT ON live.topics,live.countries,live.observations TO atlas_writer;
GRANT SELECT, INSERT, UPDATE(checked_at), DELETE ON live.releases TO atlas_writer;
GRANT SELECT, UPDATE ON live.state TO atlas_writer;
