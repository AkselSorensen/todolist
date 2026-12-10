import { query } from './db'

let ready: Promise<unknown> | undefined

export function ensureTravelIdeasTable() {
  ready ??= createTables().catch((error) => {
    ready = undefined
    throw error
  })
  return ready
}

async function createTables() {
  await query(`
    CREATE TABLE IF NOT EXISTS travel_ideas (
      id SERIAL PRIMARY KEY,
      partnership_id INT NOT NULL REFERENCES partnerships(id),
      trip_key TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('city', 'destination', 'activity', 'park', 'visit', 'reel')),
      title TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      instagram_url TEXT NOT NULL DEFAULT '',
      planned_date DATE
    )
  `)
  await query('ALTER TABLE travel_ideas ADD COLUMN IF NOT EXISTS planned_day SMALLINT CHECK (planned_day BETWEEN 1 AND 366)')
  await query("ALTER TABLE travel_ideas ADD COLUMN IF NOT EXISTS url TEXT NOT NULL DEFAULT ''")
  await query(`
    CREATE TABLE IF NOT EXISTS travel_planning_entries (
      id SERIAL PRIMARY KEY,
      partnership_id INT NOT NULL REFERENCES partnerships(id),
      trip_key TEXT NOT NULL,
      kind TEXT NOT NULL CHECK (kind IN ('budget', 'checklist')),
      title TEXT NOT NULL,
      url TEXT NOT NULL DEFAULT '',
      amount_cents INT CHECK (amount_cents >= 0),
      done BOOLEAN NOT NULL DEFAULT FALSE
    )
  `)
}
