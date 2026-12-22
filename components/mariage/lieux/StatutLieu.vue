<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Où en est un lieu : un signe tracé qui se remplit (à contacter ○, contacté ◔, visite prévue ◑, visité ●, retenu ● coché) ; écarté : barré.
import type { StatutLieu } from '~/composables/mariage/useLieuxMariage'
import { STATUTS_LIEU, libelleDe } from '~/composables/mariage/useLieuxMariage'
defineProps<{ statut: StatutLieu; seul?: boolean }>()
</script>

<template>
  <span class="sl" :class="`sl--${statut}`">
    <svg class="sl__signe" viewBox="0 0 12 12" aria-hidden="true">
      <circle cx="6" cy="6" r="4.4" />
      <path v-if="statut === 'contacte'" class="plein" d="M6 1.6A4.4 4.4 0 0 1 10.4 6H6z" />
      <path v-else-if="statut === 'visite_prevue'" class="plein" d="M6 1.6a4.4 4.4 0 0 1 0 8.8z" />
      <circle v-else-if="statut === 'visite' || statut === 'retenu'" class="plein" cx="6" cy="6" r="4.4" />
      <path v-else-if="statut === 'ecarte'" d="M2.9 9.1 9.1 2.9" />
      <path v-if="statut === 'retenu'" class="coche" d="M3.9 6.2 5.4 7.6 8.2 4.5" />
    </svg>
    <span v-if="!seul">{{ libelleDe(STATUTS_LIEU, statut) }}</span>
  </span>
</template>

<style scoped>
.sl { display: inline-flex; align-items: center; gap: 7px; font-size: 13.5px; white-space: nowrap; color: var(--encre); }
.sl__signe { width: 13px; height: 13px; flex-shrink: 0; fill: none; stroke: currentColor; stroke-width: 1.2; color: var(--sable); }
.sl__signe .plein { fill: currentColor; stroke: none; }
.sl__signe .coche { stroke: var(--papier-clair); stroke-width: 1.3; stroke-linecap: round; stroke-linejoin: round; }
.sl--contacte .sl__signe { color: var(--terre); }
.sl--visite_prevue .sl__signe { color: var(--ocre); }
.sl--visite .sl__signe { color: var(--sauge); }
.sl--retenu .sl__signe { color: var(--sauge-fonce); }
.sl--ecarte .sl__signe { color: var(--brique); }
.sl--a_contacter, .sl--ecarte { color: var(--terre); }
</style>
