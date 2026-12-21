<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Petit séparateur entre l'invitation et la date : fleuron, filet, losange, brin, étoile.
import { vignetteMotif } from '~/composables/mariage/useFairePartMotifs'
import type { Separateur } from '~/composables/mariage/useFairePartStyle'

const props = defineProps<{ sorte: Separateur; peinture: string }>()
const lPeint = computed(() => (props.peinture !== 'currentColor' ? props.peinture : 'var(--fp-orne)'))
const lFleuron = computed(() => vignetteMotif('fleuron'))
</script>

<template>
  <svg v-if="sorte === 'fleuron'" class="fps fps--fleuron" :viewBox="lFleuron.vue" aria-hidden="true"><FairePartDessin :groupes="lFleuron.groupes" :peinture="lPeint" :trait="0.9" /></svg>
  <svg v-else-if="sorte === 'filet'" class="fps fps--filet" viewBox="0 0 100 6" aria-hidden="true" :stroke="lPeint" fill="none" stroke-linecap="round"><path d="M10 3H90" stroke-width="0.5" /><circle cx="6" cy="3" r="0.8" :fill="lPeint" stroke="none" /><circle cx="94" cy="3" r="0.8" :fill="lPeint" stroke="none" /></svg>
  <svg v-else-if="sorte === 'losange'" class="fps fps--losange" viewBox="0 0 100 10" aria-hidden="true" :stroke="lPeint" fill="none"><path d="M20 5H43M57 5H80" stroke-width="0.45" /><path d="M50 1.4 53.6 5 50 8.6 46.4 5Z" stroke-width="0.5" /><path d="M50 3.4 51.6 5 50 6.6 48.4 5Z" :fill="lPeint" stroke="none" /></svg>
  <svg v-else-if="sorte === 'brin'" class="fps fps--brin" viewBox="0 0 100 20" aria-hidden="true" :stroke="lPeint" fill="none" stroke-linecap="round">
    <path d="M28 10C40 9 60 11 72 10" stroke-width="0.45" />
    <path v-for="lI in 5" :key="lI" :d="`M${30 + lI * 7} 10q2-4 6-4.4q-1.6 3.6-6 4.4M${33 + lI * 7} 10q2 4 6 4.4q-1.6-3.6-6-4.4`" stroke-width="0.4" :fill="lPeint" fill-opacity="0.12" />
  </svg>
  <svg v-else-if="sorte === 'etoile'" class="fps fps--etoile" viewBox="0 0 100 12" aria-hidden="true" :stroke="lPeint" fill="none"><path d="M24 6H42M58 6H76" stroke-width="0.4" /><path d="M50 1Q50 6 55 6Q50 6 50 11Q50 6 45 6Q50 6 50 1Z" :fill="lPeint" fill-opacity="0.25" stroke-width="0.4" /></svg>
</template>

<style scoped>
.fps { display: block; width: calc(var(--u) * 34); height: auto; overflow: visible; }
.fps--brin, .fps--losange, .fps--etoile { width: calc(var(--u) * 30); }
</style>
