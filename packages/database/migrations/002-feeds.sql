-- One fixed selection per provider. No archive generation, request bodies or reporting.
CREATE SCHEMA feeds;
CREATE TABLE feeds.editions (
  provider text PRIMARY KEY,
  url text NOT NULL,
  attribution text NOT NULL,
  source_at timestamptz NOT NULL,
  fetched_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  sha256 text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  CHECK (source_at <= fetched_at AND fetched_at < expires_at),
  CHECK (
    (provider='usgs' AND url='https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson'
      AND attribution='U.S. Geological Survey' AND expires_at-source_at=interval '15 minutes')
    OR
    (provider='world-bank' AND url='https://api.worldbank.org/v2/country/IDN/indicator/SP.POP.TOTL?format=json&per_page=100&source=2'
      AND attribution='The World Bank: World Development Indicators: UN DESA Population Division, World Population Prospects; national statistical offices; Eurostat, Demographic Statistics; UN Statistics Division, Population and Vital Statistics Report.'
      AND source_at=date_trunc('day',source_at,'UTC') AND expires_at-source_at=interval '120 days')
  )
);
CREATE TABLE feeds.earthquakes (
  id text PRIMARY KEY CHECK (id ~ '^[a-zA-Z0-9_-]{1,64}$'),
  magnitude float8 NOT NULL CHECK (magnitude BETWEEN 2.5 AND 10),
  "magnitudeType" text NOT NULL CHECK ("magnitudeType" ~ '^[a-zA-Z0-9_-]{1,16}$'),
  "occurredAt" timestamptz NOT NULL,
  "updatedAt" timestamptz NOT NULL CHECK ("occurredAt" <= "updatedAt"),
  latitude float8 NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude float8 NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  "depthKm" float8 NOT NULL CHECK ("depthKm" BETWEEN -20 AND 1000),
  review text NOT NULL CHECK (review IN ('automatic','reviewed'))
);
CREATE TABLE feeds.population (
  year integer PRIMARY KEY CHECK (year >= 1960),
  value bigint NOT NULL CHECK (value BETWEEN 0 AND 9007199254740991),
  "observationStatus" text CHECK ("observationStatus" ~ '^[A-Z]{1,4}$')
);

-- Only this narrowly privileged non-login role can replace an edition. The upsert
-- serializes competing writers for one source; a late failure rolls back all rows.
DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='atlas_feed_publisher') THEN
    CREATE ROLE atlas_feed_publisher NOLOGIN;
  END IF;
END $$;
GRANT USAGE ON SCHEMA feeds TO atlas_reader, atlas_writer, atlas_feed_publisher;
GRANT SELECT, INSERT, UPDATE ON feeds.editions TO atlas_feed_publisher;
GRANT SELECT, INSERT, DELETE ON feeds.earthquakes, feeds.population TO atlas_feed_publisher;
CREATE FUNCTION feeds.publish(
  p_provider text, p_url text, p_credit text, p_source timestamptz, p_fetch timestamptz,
  p_expiry timestamptz, p_sha text, p_rows jsonb
) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
BEGIN
  INSERT INTO feeds.editions AS e VALUES (p_provider,p_url,p_credit,p_source,p_fetch,p_expiry,p_sha)
    ON CONFLICT (provider) DO UPDATE SET source_at=p_source, fetched_at=p_fetch,
      expires_at=p_expiry, sha256=p_sha, attribution=p_credit
    WHERE e.url=p_url AND e.source_at < p_source;
  IF NOT FOUND THEN
    IF EXISTS (SELECT FROM feeds.editions WHERE provider=p_provider AND source_at=p_source AND sha256=p_sha) THEN
      RETURN 'unchanged';
    END IF;
    RETURN 'retained';
  END IF;
  IF p_rows IS NULL OR jsonb_array_length(p_rows) > (CASE WHEN p_provider='usgs' THEN 2000 ELSE 100 END) THEN
    RAISE EXCEPTION 'Invalid feed size';
  END IF;
  IF p_provider='usgs' THEN
    -- Record conversion coerces strings and can round out-of-range numbers to float8 endpoints.
    IF EXISTS (
      SELECT FROM jsonb_array_elements(p_rows) AS item
      WHERE CASE WHEN jsonb_typeof(item->'magnitude') = 'number'
        AND jsonb_typeof(item->'latitude') = 'number'
        AND jsonb_typeof(item->'longitude') = 'number'
        AND jsonb_typeof(item->'depthKm') = 'number'
        AND jsonb_typeof(item->'id') = 'string'
        AND jsonb_typeof(item->'magnitudeType') = 'string'
        AND jsonb_typeof(item->'review') = 'string'
        AND jsonb_typeof(item->'occurredAt') = 'string'
        AND jsonb_typeof(item->'updatedAt') = 'string'
      THEN (item->'magnitude')::numeric NOT BETWEEN 2.5 AND 10
        OR (item->'latitude')::numeric NOT BETWEEN -90 AND 90
        OR (item->'longitude')::numeric NOT BETWEEN -180 AND 180
        OR (item->'depthKm')::numeric NOT BETWEEN -20 AND 1000
      ELSE true END
    ) THEN
      RAISE EXCEPTION 'Invalid earthquake' USING ERRCODE = '23514';
    END IF;
    DELETE FROM feeds.earthquakes;
    INSERT INTO feeds.earthquakes SELECT * FROM jsonb_populate_recordset(NULL::feeds.earthquakes,p_rows);
    IF EXISTS (SELECT FROM feeds.earthquakes WHERE "occurredAt" < p_source-interval '24 hours' OR "updatedAt" > p_source) THEN
      RAISE EXCEPTION 'Invalid event time';
    END IF;
  ELSE
    IF EXISTS (
      SELECT FROM jsonb_array_elements(p_rows) AS item
      WHERE CASE WHEN jsonb_typeof(item->'year') = 'number'
        AND jsonb_typeof(item->'value') = 'number'
        AND coalesce(jsonb_typeof(item->'observationStatus'),'null') IN ('string','null')
      THEN (item->'year')::numeric NOT BETWEEN 1960 AND extract(year FROM p_source AT TIME ZONE 'UTC')
        OR (item->'year')::numeric <> trunc((item->'year')::numeric)
        OR (item->'value')::numeric NOT BETWEEN 0 AND 9007199254740991
        OR (item->'value')::numeric <> trunc((item->'value')::numeric)
      ELSE true END
    ) THEN
      RAISE EXCEPTION 'Invalid population' USING ERRCODE = '23514';
    END IF;
    DELETE FROM feeds.population;
    -- Convert validated integers through numeric: integer text input rejects equivalent decimals.
    INSERT INTO feeds.population SELECT * FROM jsonb_to_recordset(p_rows)
      AS r(year numeric, value numeric, "observationStatus" text);
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Invalid series';
    END IF;
  END IF;
  IF p_fetch > clock_timestamp() OR p_expiry <= clock_timestamp() THEN
    RAISE EXCEPTION 'Invalid edition time';
  END IF;
  RETURN 'published';
END $$;
ALTER FUNCTION feeds.publish OWNER TO atlas_feed_publisher;
REVOKE ALL ON FUNCTION feeds.publish FROM PUBLIC;
GRANT EXECUTE ON FUNCTION feeds.publish TO atlas_writer;

-- Read metadata and observations in one statement, never from two releases.
CREATE VIEW feeds.fresh WITH (security_barrier=true) AS
SELECT e.*, CASE WHEN provider='usgs' THEN
    coalesce((SELECT jsonb_agg(to_jsonb(q) || jsonb_build_object('url',
      'https://earthquake.usgs.gov/earthquakes/eventpage/' || q.id)
      ORDER BY q."occurredAt" DESC,q.id COLLATE "C") FROM feeds.earthquakes q),'[]'::jsonb)
  ELSE
    (SELECT jsonb_agg(to_jsonb(p) || jsonb_build_object('country','IDN','indicator','SP.POP.TOTL','unit','people')
      ORDER BY p.year DESC) FROM feeds.population p)
  END AS items
FROM feeds.editions e WHERE source_at <= clock_timestamp() AND expires_at > clock_timestamp();
GRANT SELECT ON feeds.fresh TO atlas_reader;