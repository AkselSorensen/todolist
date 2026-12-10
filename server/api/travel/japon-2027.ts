import { travelCategories } from '../../../utils/travel'
import { getCurrentAccount } from '../../utils/auth'
import { query } from '../../utils/db'
import { addJapanStarterItinerary, ensureTravelIdeasTable } from '../../utils/travelIdeas'

const tripKey = 'japon-2027'
const fields = "id, category, title, location, notes, instagram_url, planned_day, COALESCE(to_char(planned_date, 'YYYY-MM-DD'), '') AS planned_date"

export default defineEventHandler(async (event) => {
  const account = await getCurrentAccount(event)
  if (!account.partnership_id) throw createError({ statusCode: 400, message: 'Aucun espace partagé.' })
  const scope = [account.partnership_id, tripKey]

  await ensureTravelIdeasTable()

  if (event.method === 'GET') {
    await addJapanStarterItinerary(account.partnership_id, tripKey)
    return (await query(
      `SELECT ${fields} FROM travel_ideas WHERE partnership_id = $1 AND trip_key = $2
       ORDER BY planned_day NULLS LAST, travel_ideas.planned_date NULLS LAST, id`, scope
    )).rows
  }

  if (event.method === 'POST') {
    return (await query(
      `INSERT INTO travel_ideas (partnership_id, trip_key, category, title, location, notes, instagram_url, planned_date, planned_day)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING ${fields}`,
      [...scope, ...await readIdea(event)]
    )).rows[0]
  }

  if (event.method !== 'PATCH' && event.method !== 'DELETE') {
    throw createError({ statusCode: 405 })
  }

  const id = Number(getQuery(event).id)
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    throw createError({ statusCode: 400, message: 'Idée invalide.' })
  }

  const result = event.method === 'DELETE'
    ? await query('DELETE FROM travel_ideas WHERE partnership_id = $1 AND trip_key = $2 AND id = $3', [...scope, id])
    : await query(
      `UPDATE travel_ideas SET category = $4, title = $5, location = $6, notes = $7, instagram_url = $8, planned_date = $9, planned_day = $10
       WHERE partnership_id = $1 AND trip_key = $2 AND id = $3 RETURNING ${fields}`, [...scope, id, ...await readIdea(event)]
    )

  if (!result.rowCount) throw createError({ statusCode: 404, message: 'Cette idée est introuvable.' })
  return event.method === 'DELETE' ? { deleted: true } : result.rows[0]
})

async function readIdea(event: Parameters<typeof readBody>[0]) {
  const body = await readBody<Record<string, unknown> | null>(event)
  const category = body?.category
  if (typeof category !== 'string' || !Object.hasOwn(travelCategories, category)) {
    throw createError({ statusCode: 400, message: 'Choisis une catégorie.' })
  }

  function readText(key: string, limit: number) {
    const value = body?.[key] ?? ''
    if (typeof value !== 'string' || value.trim().length > limit) {
      throw createError({ statusCode: 400, message: 'Un champ est invalide ou trop long.' })
    }
    return value.trim()
  }

  const title = readText('title', 120)
  if (!title) throw createError({ statusCode: 400, message: 'Donne un titre à cette idée.' })

  const instagram = readText('instagram_url', 2048)
  if (instagram || category === 'reel') {
    const url = URL.canParse(instagram) ? new URL(instagram) : null
    if (!url || url.protocol !== 'https:' || !['instagram.com', 'www.instagram.com'].includes(url.host)
      || url.username || url.password || !/^\/(?:[\w.]+\/)?reels?\/[\w-]+\/?$/.test(url.pathname)) {
      throw createError({ statusCode: 400, message: 'Colle le lien HTTPS d’un Reel Instagram.' })
    }
  }

  const date = readText('planned_date', 10)
  if (date && (!/^2027-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date))
    || new Date(date).toISOString().slice(0, 10) !== date)) {
    throw createError({ statusCode: 400, message: 'Choisis une date valide en 2027.' })
  }

  const day = body?.planned_day ?? null
  if (day !== null && (typeof day !== 'number' || !Number.isInteger(day) || day < 1 || day > 366)) {
    throw createError({ statusCode: 400, message: 'Choisis un numéro de jour valide.' })
  }

  return [category, title, readText('location', 120), readText('notes', 3000), instagram, date || null, day]
}
