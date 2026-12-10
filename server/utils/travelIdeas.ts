import { query } from './db'
import { japan2027Ideas } from '../../utils/japan2027'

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
  await query(`
    CREATE TABLE IF NOT EXISTS travel_starter_itineraries (
      partnership_id INT NOT NULL REFERENCES partnerships(id),
      trip_key TEXT NOT NULL,
      PRIMARY KEY (partnership_id, trip_key)
    )
  `)
}

export async function addJapanStarterItinerary(partnershipId: number, tripKey: string) {
  await query(`
    WITH added AS (
      INSERT INTO travel_starter_itineraries (partnership_id, trip_key)
      VALUES ($1, $2)
      ON CONFLICT DO NOTHING
      RETURNING partnership_id, trip_key
    )
    INSERT INTO travel_ideas (partnership_id, trip_key, planned_day, category, title, location, notes)
    SELECT added.partnership_id, added.trip_key, idea.day, idea.category, idea.title, idea.location, idea.notes
    FROM added
    CROSS JOIN jsonb_to_recordset($3::jsonb) AS idea(day smallint, category text, title text, location text, notes text)
  `, [partnershipId, tripKey, JSON.stringify(japan2027Ideas.map(([day, category, title, location, notes]) => ({
    day, category, title, location, notes,
  })))])
}
