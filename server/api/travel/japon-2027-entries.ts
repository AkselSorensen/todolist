import { getCurrentAccount } from '../../utils/auth'
import { query } from '../../utils/db'
import { ensureTravelIdeasTable } from '../../utils/travelIdeas'

const fields = 'id, kind, title, url, amount_cents, done'

export default defineEventHandler(async (event) => {
  const account = await getCurrentAccount(event)
  if (!account.partnership_id) throw createError({ statusCode: 400 })
  await ensureTravelIdeasTable()
  const scope = [account.partnership_id, 'japon-2027']

  if (event.method === 'GET') {
    return (await query(`SELECT ${fields} FROM travel_planning_entries
      WHERE partnership_id = $1 AND trip_key = $2 ORDER BY id`, scope)).rows
  }

  if (event.method === 'POST') {
    const body = await readBody(event)
    if (body?.kind !== 'budget' && body?.kind !== 'checklist') throw createError({ statusCode: 400 })
    const [title, url, amount] = readFields(body)
    return (await query(`INSERT INTO travel_planning_entries
      (partnership_id, trip_key, kind, title, url, amount_cents)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${fields}`,
    [...scope, body.kind, title, url, body.kind === 'budget' ? amount : null])).rows[0]
  }

  const id = Number(getQuery(event).id)
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw createError({ statusCode: 400 })
  const target = 'partnership_id = $1 AND trip_key = $2 AND id = $3'

  if (event.method === 'DELETE') {
    const result = await query(`DELETE FROM travel_planning_entries WHERE ${target}`, [...scope, id])
    if (!result.rowCount) throw createError({ statusCode: 404 })
    return { deleted: true }
  }

  if (event.method !== 'PATCH') throw createError({ statusCode: 405 })
  const body = await readBody(event)
  const result = typeof body?.done === 'boolean'
    ? await query(`UPDATE travel_planning_entries SET done = $4
        WHERE ${target} AND kind = 'checklist' RETURNING ${fields}`, [...scope, id, body.done])
    : await query(`UPDATE travel_planning_entries SET title = $4, url = $5,
        amount_cents = CASE WHEN kind = 'budget' THEN $6::int ELSE NULL END
        WHERE ${target} RETURNING ${fields}`, [...scope, id, ...readFields(body)])

  if (!result.rowCount) throw createError({ statusCode: 404 })
  return result.rows[0]
})

function readFields(body: { title?: unknown; url?: unknown; amount_cents?: unknown } | null) {
  const title = typeof body?.title === 'string' ? body.title.trim() : ''
  const url = body?.url ?? ''
  const amount = body?.amount_cents ?? null
  if (!title || title.length > 120 || typeof url !== 'string' || url.length > 2048) {
    throw createError({ statusCode: 400, message: 'Vérifie le titre et le lien.' })
  }
  if (url) {
    const parsed = URL.canParse(url) ? new URL(url) : null
    if (!parsed || !['https:', 'http:'].includes(parsed.protocol) || parsed.username || parsed.password) {
      throw createError({ statusCode: 400, message: 'Colle un lien web valide.' })
    }
  }
  if (amount !== null && (typeof amount !== 'number' || !Number.isInteger(amount) || amount < 0 || amount > 100000000)) {
    throw createError({ statusCode: 400, message: 'Saisis un montant valide.' })
  }
  return [title, url, amount]
}
