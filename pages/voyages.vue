<template>
  <div class="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:py-10">
    <header class="relative overflow-hidden rounded-3xl border border-rose/25 bg-gradient-to-br from-rose/15 via-surface to-lavender/10 p-6 sm:p-10">
      <Icon icon="lucide:plane" class="absolute right-8 top-8 hidden h-24 w-24 -rotate-12 text-rose/20 sm:block" />
      <p class="mb-2 text-sm font-medium text-rose">Planification de voyages</p>
      <h1 class="text-4xl font-bold tracking-tight sm:text-6xl">Japon 2027</h1>
      <div class="mt-6 flex flex-wrap gap-3">
        <button type="button" class="inline-flex items-center gap-2 rounded-xl bg-rose px-4 py-2.5 font-semibold text-dark"
          @click="openForm()">
          <Icon icon="lucide:plus" class="h-4 w-4" /> Ajouter une idée
        </button>
        <a href="#budget" class="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 font-semibold">
          <Icon icon="lucide:wallet" class="h-4 w-4" /> Budget
        </a>
        <a href="#checklist" class="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 font-semibold">
          <Icon icon="lucide:list-checks" class="h-4 w-4" /> Checklist
        </a>
      </div>
    </header>

    <form v-if="showForm" class="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6" @submit.prevent="saveIdea">
      <h2 class="text-xl font-bold">{{ editingId ? 'Modifier l’idée' : 'Nouvelle idée' }}</h2>
      <div class="grid gap-4 sm:grid-cols-2">
        <label class="travel-label">Catégorie
          <select v-model="draft.category" class="travel-field">
            <option v-for="(category, key) in travelCategories" :key="key" :value="key">{{ category.label }}</option>
          </select>
        </label>
        <label class="travel-label">Titre
          <input ref="titleInput" v-model.trim="draft.title" class="travel-field" required maxlength="120">
        </label>
        <label class="travel-label">Ville ou région
          <input v-model.trim="draft.location" class="travel-field" maxlength="120" placeholder="Facultatif">
        </label>
        <label class="travel-label">Date envisagée
          <input v-model="draft.planned_date" type="date" class="travel-field" min="2027-01-01" max="2027-12-31">
        </label>
        <label class="travel-label">Jour du voyage
          <input v-model="plannedDay" type="number" class="travel-field" min="1" max="366" step="1" placeholder="Facultatif">
        </label>
        <label class="travel-label sm:col-span-2">Lien du Reel Instagram {{ draft.category === 'reel' ? '' : '(facultatif)' }}
          <input v-model.trim="draft.instagram_url" type="url" class="travel-field" :required="draft.category === 'reel'"
            maxlength="2048">
        </label>
        <label class="travel-label sm:col-span-2">Lien web (facultatif)
          <input v-model.trim="draft.url" type="url" class="travel-field" maxlength="2048">
        </label>
        <label class="travel-label sm:col-span-2">Notes
          <textarea v-model.trim="draft.notes" class="travel-field" maxlength="3000" rows="3" />
        </label>
      </div>
      <p v-if="formError" role="alert" class="text-sm text-rose">{{ formError }}</p>
      <div class="flex flex-wrap gap-3">
        <button type="submit" :disabled="saving" class="rounded-xl bg-rose px-4 py-2 font-semibold text-dark disabled:opacity-50">
          {{ saving ? 'Enregistrement…' : 'Enregistrer' }}
        </button>
        <button type="button" :disabled="saving" class="rounded-xl border border-border px-4 py-2" @click="showForm = false">Annuler</button>
      </div>
    </form>

    <section aria-labelledby="travel-list-title" class="space-y-4">
      <h2 id="travel-list-title" class="text-2xl font-bold">{{ filter === 'itinerary' ? 'Itinéraire' : 'Nos idées' }}</h2>
      <div class="flex flex-wrap gap-2" aria-label="Filtres du carnet" role="group">
        <button v-for="option in filters" :key="option.value" type="button"
          :aria-pressed="filter === option.value" class="rounded-full border px-3 py-1.5 text-sm transition-colors"
          :class="filter === option.value ? 'border-rose/50 bg-rose/15 text-rose' : 'border-border bg-surface text-text-muted hover:text-text'"
          @click="filter = option.value">{{ option.label }}</button>
      </div>
      <p v-if="status === 'pending'" role="status" class="text-text-muted">Chargement du carnet…</p>
      <div v-else-if="error" role="alert" class="rounded-2xl border border-border bg-surface p-5">
        <p>Impossible de charger le carnet.</p>
        <button type="button" class="mt-2 text-rose hover:underline" @click="refresh()">Réessayer</button>
      </div>
      <p v-else-if="!visibleIdeas.length" class="rounded-2xl border border-dashed border-border p-6 text-text-muted">
        {{ filter === 'itinerary' ? 'Ajoutez un numéro de jour ou une date à une idée pour la retrouver ici.' : 'Aucune idée dans cette vue pour le moment.' }}
      </p>
      <div v-else class="grid gap-3 sm:grid-cols-2">
        <article v-for="idea in visibleIdeas" :key="idea.id" class="min-w-0 space-y-3 rounded-2xl border border-border bg-surface p-4">
          <div class="flex items-center justify-between gap-2 text-sm text-lavender">
            <span class="inline-flex items-center gap-2">
              <Icon :icon="travelCategories[idea.category].icon" class="h-4 w-4" />{{ travelCategories[idea.category].label }}
            </span>
            <span class="text-right">
              <span v-if="idea.planned_day" class="block">Jour {{ idea.planned_day }}</span>
              <time v-if="idea.planned_date" :datetime="idea.planned_date">{{ formatDate(idea.planned_date) }}</time>
            </span>
          </div>
          <div>
            <h3 class="break-words text-lg font-bold">{{ idea.title }}</h3>
            <p v-if="idea.location" class="break-words text-sm text-text-muted">{{ idea.location }}</p>
          </div>
          <p v-if="idea.notes" class="whitespace-pre-wrap break-words text-sm">{{ idea.notes }}</p>
          <a v-if="idea.instagram_url" :href="idea.instagram_url" target="_blank" rel="noopener noreferrer"
            class="inline-flex items-center gap-2 text-sm text-rose hover:underline">
            <Icon icon="lucide:external-link" class="h-4 w-4" /> Voir le Reel sur Instagram
          </a>
          <a v-if="idea.url" :href="idea.url" target="_blank" rel="noopener noreferrer"
            class="block text-sm text-lavender underline">Ouvrir le lien</a>
          <div class="flex flex-wrap gap-3 border-t border-border pt-3 text-sm">
            <button type="button" :disabled="saving" class="text-lavender hover:underline" @click="openForm(idea)">Modifier</button>
            <button type="button" :disabled="deletingId !== null || saving" class="text-text-muted hover:text-rose" @click="deleteIdea(idea)">Supprimer</button>
          </div>
        </article>
      </div>
      <p v-if="deleteError" role="alert" class="text-sm text-rose">{{ deleteError }}</p>
    </section>
    <TravelJapanPlanning />
  </div>
</template>

<script setup lang="ts">
import { travelCategories, type TravelCategory, type TravelIdea, type TravelIdeaDraft } from '~/utils/travel'

useHead({ title: 'Japon 2027 · Planification de voyages' })

const endpoint = '/api/travel/japon-2027'
const { data: ideas, status, error, refresh } = await useFetch<TravelIdea[]>(endpoint, { default: () => [] })

const filters = [
  { value: 'all', label: 'Toutes les idées' },
  { value: 'itinerary', label: 'Itinéraire' },
  ...Object.entries(travelCategories).map(([value, category]) => ({ value, label: category.plural })),
]
const filter = ref('itinerary')
const visibleIdeas = computed(() => ideas.value.filter((idea) => {
  if (filter.value === 'all') return true
  if (filter.value === 'itinerary') return Boolean(idea.planned_day || idea.planned_date)
  return filter.value === idea.category
}))

const showForm = ref(false)
const editingId = ref<number | null>(null)
const saving = ref(false)
const deletingId = ref<number | null>(null)
const formError = ref('')
const deleteError = ref('')
const titleInput = ref<HTMLInputElement | null>(null)
const draft = ref<TravelIdeaDraft>(emptyDraft())
const plannedDay = computed<number | string>({
  get: () => draft.value.planned_day ?? '',
  set: (value) => { draft.value.planned_day = value === '' ? null : Number(value) },
})
const dateFormatter = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' })

function emptyDraft(category: TravelCategory = 'activity'): TravelIdeaDraft {
  return { category, title: '', location: '', notes: '', instagram_url: '', url: '', planned_date: '', planned_day: null }
}

function formatDate(date: string) {
  return dateFormatter.format(new Date(date))
}

async function openForm(idea?: TravelIdea) {
  if (saving.value) return
  const category = Object.hasOwn(travelCategories, filter.value) ? filter.value as TravelCategory : undefined
  editingId.value = idea?.id ?? null
  draft.value = idea ? { ...idea } : emptyDraft(category)
  formError.value = ''
  showForm.value = true
  await nextTick()
  titleInput.value?.focus()
}

async function saveIdea() {
  saving.value = true
  formError.value = ''
  const id = editingId.value
  try {
    await $fetch(endpoint, { method: id ? 'PATCH' : 'POST', query: id ? { id } : undefined, body: draft.value })
    if (filter.value === 'itinerary' && !draft.value.planned_day && !draft.value.planned_date) filter.value = 'all'
    showForm.value = false
    await refresh()
  } catch (error) {
    const response = error as { data?: { statusCode?: number, message?: string } }
    formError.value = response.data?.statusCode === 400 && response.data.message
      ? response.data.message
      : 'Impossible d’enregistrer cette idée. Réessaie dans un instant.'
  } finally {
    saving.value = false
  }
}

async function deleteIdea(idea: TravelIdea) {
  if (!window.confirm(`Supprimer « ${idea.title} » du carnet ?`)) return
  deletingId.value = idea.id
  deleteError.value = ''
  try {
    await $fetch(endpoint, { method: 'DELETE', query: { id: idea.id } })
    if (editingId.value === idea.id) showForm.value = false
    await refresh()
  } catch {
    deleteError.value = 'Impossible de supprimer cette idée. Réessaie dans un instant.'
  } finally {
    deletingId.value = null
  }
}
</script>

<style scoped>
.travel-label {
  display: grid;
  align-content: start;
  gap: 0.375rem;
  min-width: 0;
  font-size: 0.875rem;
}

.travel-field {
  width: 100%;
  min-width: 0;
  border: 1px solid var(--color-border);
  border-radius: 0.75rem;
  background: var(--color-surface2);
  padding: 0.625rem 0.75rem;
  color: var(--color-text);
  color-scheme: dark;
}

.travel-field:focus-visible {
  outline: 2px solid var(--color-lavender);
}
</style>
