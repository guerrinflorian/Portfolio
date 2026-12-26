<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Ce que le traiteur apporte ou non, d'un signe tracé : coché = compris, plus = en option, barré = non, point = à demander.
import type { Fourni, Materiel } from '~/composables/mariage/useTraiteursMariage'
import { FOURNI, MATERIELS } from '~/composables/mariage/useTraiteursMariage'
import { libelleDe } from '~/composables/mariage/useLieuxMariage'
const props = defineProps<{ nom: string; etat: Fourni | Materiel; materiel?: boolean; detail?: string }>()
const lSigne = computed(() => ({ compris: 'oui', oui: 'oui', probable: 'presque', option: 'plus', partiel: 'plus', non: 'non', a_verifier: 'inconnu' }[props.etat]))
const lLibelle = computed(() => libelleDe(props.materiel ? MATERIELS : FOURNI, props.etat))
</script>

<template>
  <span class="sf" :class="`sf--${lSigne}`" :title="detail || `${nom} : ${lLibelle.toLowerCase()}`">
    <svg viewBox="0 0 14 14" aria-hidden="true">
      <circle cx="7" cy="7" r="5.8" />
      <path v-if="lSigne === 'oui' || lSigne === 'presque'" d="M4.3 7.3 6.2 9.2 9.8 5.1" />
      <path v-else-if="lSigne === 'plus'" d="M7 4.4v5.2M4.4 7h5.2" />
      <path v-else-if="lSigne === 'non'" d="M4.9 4.9l4.2 4.2M9.1 4.9 4.9 9.1" />
      <path v-else d="M7 7h.01" />
    </svg>
    <span class="sf__nom">{{ nom }}<small>{{ lLibelle.toLowerCase() }}</small></span>
  </span>
</template>

<style scoped>
.sf { display: inline-flex; align-items: flex-start; gap: 7px; font-size: 14px; line-height: 1.25; }
.sf svg { width: 16px; height: 16px; margin-top: 1px; flex-shrink: 0; fill: none; stroke: var(--sable); stroke-width: 1.2; stroke-linecap: round; stroke-linejoin: round; }
.sf small { display: block; font-size: 12px; color: var(--terre); }
.sf--oui svg { stroke: var(--papier-clair); }
.sf--oui circle { fill: var(--sauge-fonce); stroke: var(--sauge-fonce); }
.sf--presque svg { stroke: var(--sauge-fonce); }
.sf--plus svg { stroke: var(--ocre); }
.sf--non svg { stroke: var(--brique); }
.sf--inconnu svg path { stroke-width: 2; }
.sf--inconnu .sf__nom { color: var(--terre); }
</style>
