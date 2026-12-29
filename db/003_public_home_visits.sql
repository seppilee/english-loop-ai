-- Public home-page visits: aggregated by Korea date, no individual visitor IDs.
CREATE TABLE IF NOT EXISTS english_loop.public_home_visits (
  day date PRIMARY KEY,
  visits bigint NOT NULL DEFAULT 0 CHECK (visits >= 0)
);
