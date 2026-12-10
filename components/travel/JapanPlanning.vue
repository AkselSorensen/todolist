<template>
  <div class="grid items-start gap-4 lg:grid-cols-2">
    <section v-for="panel in panels" :id="panel.kind" :key="panel.kind"
      :aria-labelledby="`${panel.kind}-heading`" class="scroll-mt-24 space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6">
      <header class="flex flex-wrap items-baseline justify-between gap-2">
        <h2 :id="`${panel.kind}-heading`" class="text-xl font-bold">{{ panel.title }}</h2>
        <p v-if="panel.kind === 'budget' && budgetTotal !== null" class="font-semibold text-lavender">
          Total {{ formatAmount(budgetTotal) }}
        </p>
        <p v-if="panel.kind === 'checklist' && grouped.checklist.length" class="text-sm text-text-muted">
          {{ completed }} / {{ grouped.checklist.length }} terminées
        </p>
      </header>

      <button v-if="!forms[panel.kind]" type="button" class="rounded-xl border border-border px-3 py-2 text-sm text-lavender"
        @click="openForm(panel.kind)">{{ panel.add }}</button>
      <form v-else class="grid gap-3" @submit.prevent="save(panel.kind)">
        <label class="planning-label">Titre
          <input v-model.trim="forms[panel.kind]!.title" class="planning-field" required maxlength="120">
        </label>
        <label class="planning-label">Lien (facultatif)
          <input v-model.trim="forms[panel.kind]!.url" type="url" class="planning-field" maxlength="2048">
        </label>
        <label v-if="panel.kind === 'budget'" class="planning-label">Montant en € (facultatif)
          <input v-model="forms[panel.kind]!.amount" type="number" step="0.01" min="0" max="1000000" class="planning-field">
        </label>
        <div class="flex flex-wrap gap-2">
          <button type="submit" :disabled="busy" class="rounded-xl bg-rose px-3 py-2 text-sm font-semibold text-dark">Enregistrer</button>
          <button type="button" :disabled="busy" class="rounded-xl border border-border px-3 py-2 text-sm"
            @click="forms[panel.kind] = null">Annuler</button>
        </div>
      </form>

      <p v-if="messages[panel.kind]" role="alert" class="text-sm text-rose">{{ messages[panel.kind] }}</p>
      <p v-if="status === 'pending'" role="status" class="text-sm text-text-muted">Chargement…</p>
      <button v-else-if="error" type="button" class="text-sm text-rose underline" @click="refresh()">Réessayer le chargement</button>
      <p v-else-if="!grouped[panel.kind].length" class="text-sm text-text-muted">{{ panel.empty }}</p>
      <ul v-else class="divide-y divide-border">
        <li v-for="entry in grouped[panel.kind]" :key="entry.id" class="flex flex-wrap items-start gap-3 py-3">
          <input v-if="entry.kind === 'checklist'" type="checkbox" class="mt-1 accent-lavender"
            :aria-label="entry.title" :checked="entry.done" :disabled="busy" @change="toggle(entry, $event)">
          <div class="min-w-0 flex-1">
            <p class="break-words font-medium" :class="{ 'text-text-muted line-through': entry.done }">{{ entry.title }}</p>
            <a v-if="entry.url" :href="entry.url" target="_blank" rel="noopener noreferrer" class="text-sm text-lavender underline">Ouvrir le lien</a>
            <p v-if="entry.amount_cents !== null" class="text-sm text-text-muted">{{ formatAmount(entry.amount_cents) }}</p>
          </div>
          <div class="flex gap-2 text-sm">
            <button type="button" :disabled="busy" class="text-lavender" @click="openForm(entry.kind, entry)">Modifier</button>
            <button type="button" :disabled="busy" class="text-text-muted hover:text-rose" @click="remove(entry)">Supprimer</button>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { TravelEntry, TravelEntryKind } from '~/utils/travel'

interface EntryForm {
  id?: number
  title: string
  url: string
  amount: number | string
}

const panels = [
  { kind: 'budget', title: 'Budget', add: 'Ajouter une dépense', empty: 'Aucune dépense enregistrée.' },
  { kind: 'checklist', title: 'Checklist', add: 'Ajouter une tâche', empty: 'Aucune tâche enregistrée.' },
] as const
const endpoint = '/api/travel/japon-2027-entries'
const { data, status, error, refresh } = await useFetch<TravelEntry[]>(endpoint, { default: () => [] })
const grouped = computed(() => ({
  budget: data.value.filter(entry => entry.kind === 'budget'),
  checklist: data.value.filter(entry => entry.kind === 'checklist'),
}))
const completed = computed(() => grouped.value.checklist.filter(entry => entry.done).length)
const budgetTotal = computed(() => {
  const amounts = grouped.value.budget.flatMap(entry => entry.amount_cents === null ? [] : [entry.amount_cents])
  return amounts.length ? amounts.reduce((sum, amount) => sum + amount, 0) : null
})
const forms = reactive<Record<TravelEntryKind, EntryForm | null>>({ budget: null, checklist: null })
const messages = reactive({ budget: '', checklist: '' })
const busy = ref(false)
const money = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })

function formatAmount(cents: number) {
  return money.format(cents / 100)
}

function openForm(kind: TravelEntryKind, entry?: TravelEntry) {
  messages[kind] = ''
  forms[kind] = {
    id: entry?.id, title: entry?.title ?? '', url: entry?.url ?? '',
    amount: entry?.amount_cents == null ? '' : entry.amount_cents / 100,
  }
}

async function save(kind: TravelEntryKind) {
  const form = forms[kind]
  if (!form) return
  await update(kind, async () => {
    await $fetch(endpoint, {
      method: form.id ? 'PATCH' : 'POST',
      query: form.id ? { id: form.id } : undefined,
      body: { kind, title: form.title, url: form.url, amount_cents: form.amount === '' ? null : Math.round(Number(form.amount) * 100) },
    })
    forms[kind] = null
  })
}

async function toggle(entry: TravelEntry, event: Event) {
  const checkbox = event.target as HTMLInputElement
  const done = checkbox.checked
  checkbox.checked = entry.done
  await update(entry.kind, async () => {
    await $fetch(endpoint, { method: 'PATCH', query: { id: entry.id }, body: { done } })
  })
}

async function remove(entry: TravelEntry) {
  if (!window.confirm(`Supprimer « ${entry.title} » ?`)) return
  await update(entry.kind, async () => {
    await $fetch(endpoint, { method: 'DELETE', query: { id: entry.id } })
    if (forms[entry.kind]?.id === entry.id) forms[entry.kind] = null
  })
}

async function update(kind: TravelEntryKind, action: () => Promise<void>) {
  if (busy.value) return
  busy.value = true
  messages[kind] = ''
  try {
    await action()
    await refresh()
  } catch (error) {
    const response = error as { data?: { statusCode?: number; message?: string } }
    messages[kind] = response.data?.statusCode === 400 && response.data.message
      ? response.data.message
      : 'Impossible d’enregistrer la modification.'
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.planning-label {
  display: grid;
  gap: 0.375rem;
  font-size: 0.875rem;
}

.planning-field {
  width: 100%;
  min-width: 0;
  padding: 0.625rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: 0.75rem;
  background: var(--color-surface2);
}
</style>
