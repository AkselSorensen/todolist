<template>
  <section id="budget" aria-labelledby="japan-budget-title" class="space-y-5 rounded-2xl border border-border bg-surface p-4 sm:p-6">
    <header class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 id="japan-budget-title" class="text-2xl font-bold">Budget pour deux</h2>
        <p class="mt-1 text-sm text-text-muted">12 jours sur place · 11 nuits · Vols en classe économique</p>
      </div>
      <div class="rounded-xl bg-lavender/10 px-4 py-2">
        <p class="text-sm text-text-muted">Budget cible</p>
        <p class="text-2xl font-bold text-lavender">{{ euros(total.target) }}</p>
      </div>
    </header>

    <p class="text-sm text-text-muted">
      Estimation au 10 décembre 2026 pour un départ de Paris, une arrivée à Tokyo et un retour depuis Osaka.
      Les prix dépendront des dates choisies. Conversion indicative à 175 ¥ pour 1 €.
      <a :href="exchangeSource" target="_blank" rel="noopener noreferrer" class="text-lavender underline">Taux de référence BCE</a>
    </p>

    <ul class="divide-y divide-border border-y border-border">
      <li v-for="item in items" :key="item.title" class="grid gap-1 py-3 sm:grid-cols-[1fr_auto] sm:gap-4">
        <div>
          <h3 class="font-semibold">{{ item.title }}</h3>
          <p class="mt-1 text-sm text-text-muted">
            {{ item.details }}
            <a v-for="source in item.sources" :key="source.url" :href="source.url" target="_blank"
              rel="noopener noreferrer" class="mr-2 inline-block text-lavender underline">{{ source.label }}</a>
          </p>
        </div>
        <div class="text-sm sm:text-right">
          <p class="font-semibold">{{ euros(item.target) }}</p>
          <p class="text-text-muted">{{ range(item) }}</p>
        </div>
      </li>
    </ul>

    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <p class="font-semibold">Fourchette pour les quatre postes</p>
      <p class="font-bold text-lavender">{{ range(total) }}</p>
    </div>
    <p class="text-sm text-text-muted">
      Pour les repas, prévoir en plus {{ range(meals) }} pour deux. Le budget cible avec les repas passe à
      <strong class="text-text">{{ euros(total.target + meals.target) }}</strong>.
      L’assurance, les achats et le pass Express à Universal sont à prévoir à part.
      <a :href="mealSource" target="_blank" rel="noopener noreferrer" class="text-lavender underline">Repères pour les repas</a>
    </p>
  </section>
</template>

<script setup lang="ts">
const exchangeSource = 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/eurofxref-graph-jpy.en.html'
const mealSource = 'https://www.japan-guide.com/e/e2410.html'

const items = [
  {
    title: 'Vols',
    low: 1800, target: 2400, high: 3000,
    details: 'Deux billets en économie. Les tarifs aller-retour publiés servent de repère pour estimer le billet multi-destinations. Vérifier le bagage en soute au moment du devis.',
    sources: [{ label: 'Tarifs ANA', url: 'https://www.ana.co.jp/plan-book/fr-fr/flights-from-paris' }],
  },
  {
    title: 'Hôtels et ryokan',
    low: 1200, target: 1400, high: 1850,
    details: 'Une chambre double, avec 4 nuits à Tokyo, 1 en ryokan à Hakone, 4 à Kyoto et 2 à Osaka.',
    sources: [{ label: 'Tarifs HotelBank', url: 'https://en.hotelbank.jp/travel-styles/japan-accommodation-costs-for-two-business-hotel-%C2%A516k-ryokan-%C2%A535k/' }],
  },
  {
    title: 'Trains et transports locaux',
    low: 260, target: 320, high: 380,
    details: 'Tokyo–Hakone, Shinkansen Odawara–Kyoto, aller-retour à Nara, Kyoto–Osaka, métros et transferts aéroport. Estimation avec des billets à l’unité.',
    sources: [
      { label: 'Tarifs Shinkansen', url: 'https://jr-shinkansen.net/en/articles/odawara-kyoto/' },
      { label: 'Trains vers Hakone', url: 'https://www.odakyu.jp/english/transport/riding/howto/' },
    ],
  },
  {
    title: 'Activités et visites',
    low: 200, target: 280, high: 360,
    details: 'Deux entrées à Universal Studios Japan, les jardins et temples payants et une dégustation de thé.',
    sources: [{ label: 'Billetterie Universal', url: 'https://www.usj.co.jp/web/en/us/tickets' }],
  },
]

const total = items.reduce((sum, item) => ({
  low: sum.low + item.low,
  target: sum.target + item.target,
  high: sum.high + item.high,
}), { low: 0, target: 0, high: 0 })

const meals = { low: 600, target: 800, high: 900 }
const formatEuro = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })

function euros(value: number) {
  return formatEuro.format(value)
}

function range({ low, high }: { low: number; high: number }) {
  return `${euros(low)} à ${euros(high)}`
}
</script>
