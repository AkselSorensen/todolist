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
  await query('ALTER TABLE travel_ideas ADD COLUMN IF NOT EXISTS archived BOOLEAN NOT NULL DEFAULT FALSE')
  await archiveStarterIdeas()
  await query(`
    CREATE TABLE IF NOT EXISTS travel_category_resets (
      partnership_id INT NOT NULL REFERENCES partnerships(id),
      trip_key TEXT NOT NULL,
      PRIMARY KEY (partnership_id, trip_key)
    )
  `)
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

export async function archiveExistingParksAndActivities(partnershipId: number, tripKey: string) {
  await query(`
    WITH reset AS (
      INSERT INTO travel_category_resets (partnership_id, trip_key)
      VALUES ($1, $2) ON CONFLICT DO NOTHING
      RETURNING partnership_id, trip_key
    )
    UPDATE travel_ideas AS idea SET archived = TRUE
    FROM reset
    WHERE idea.partnership_id = reset.partnership_id AND idea.trip_key = reset.trip_key
      AND idea.category IN ('activity', 'park') AND NOT idea.archived
  `, [partnershipId, tripKey])
}

async function archiveStarterIdeas() {
  const { rows } = await query("SELECT to_regclass('travel_starter_itineraries') AS marker")
  if (!rows[0].marker) return

  await query('ALTER TABLE travel_starter_itineraries ADD COLUMN IF NOT EXISTS archived BOOLEAN NOT NULL DEFAULT FALSE')

  // Fingerprints of the 20 original suggestions. Edited entries and attached links stay visible.
  const originalIdeas = [
    'd8c4015874ad30156335389dcc0f2064', 'a3191bf60e97ece87b4adc34745df11e',
    '666dc17ea323e574f2cb8fa3bff9bc2b', 'c55feee30ad2d161293c6269326dbfd4',
    '40993ff8ed2576e2ccb0bba9573663ce', '81621e43a7799e3921259fc6498a4738',
    'ef32f7276c9bf29512ce222a2e323853', '0b6cd161cc8e61c0e3816e38725d269c',
    '190c441bb8353ff6918c520cd75736bb', '2960716ecd5778c236811aad7e3527c9',
    '16a571ae4e783896eb6c6ab550680c02', '76f7638d6bb88e8605339e6ad219f2b9',
    '909c83591399d8c3e754716c6418f0e5', '8dbf7da1a61400a5bca58917541b34fc',
    'a4b587e6d602ab4a5f4e7d3b1dd54e1c', '99c85cf64af717fab319c46e919e9f53',
    '24d61c4faabfedd7cf953361cfb5af82', 'a2237bb90f37b88899abd7f0e1396fcd',
    '159ee4d5154f6707516bfb568efb9d14', '658d0078de51b8af7563ba483a56dc4c',
  ]

  await query(`
    WITH migrated AS (
      UPDATE travel_starter_itineraries SET archived = TRUE
      WHERE trip_key = 'japon-2027' AND NOT archived
      RETURNING partnership_id, trip_key
    )
    UPDATE travel_ideas AS idea SET archived = TRUE
    FROM migrated
    WHERE idea.partnership_id = migrated.partnership_id AND idea.trip_key = migrated.trip_key
      AND idea.planned_date IS NULL AND idea.instagram_url = '' AND idea.url = ''
      AND md5(concat_ws(chr(31), idea.planned_day, idea.category, idea.title, idea.location, idea.notes)) = ANY($1::text[])
  `, [originalIdeas])
}
