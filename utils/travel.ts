export const travelCategories = {
  city: { label: 'Ville', plural: 'Villes', icon: 'lucide:building-2' },
  destination: { label: 'Destination', plural: 'Destinations', icon: 'lucide:map-pin' },
  activity: { label: 'Activité', plural: 'Activités', icon: 'lucide:sparkles' },
  park: { label: 'Parc', plural: 'Parcs', icon: 'lucide:trees' },
  visit: { label: 'Visite', plural: 'Visites', icon: 'lucide:landmark' },
  reel: { label: 'Reel Instagram', plural: 'Reels Instagram', icon: 'lucide:instagram' },
} as const

export type TravelCategory = keyof typeof travelCategories

export interface TravelIdeaDraft {
  category: TravelCategory
  title: string
  location: string
  notes: string
  instagram_url: string
  url: string
  planned_date: string
  planned_day: number | null
}

export interface TravelIdea extends TravelIdeaDraft {
  id: number
}

export type TravelEntryKind = 'budget' | 'checklist'

export interface TravelEntry {
  id: number
  kind: TravelEntryKind
  title: string
  url: string
  amount_cents: number | null
  done: boolean
}
