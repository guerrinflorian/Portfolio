<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Statut d'un prestataire : un signe tracé qui se remplit au fil du chemin
// (à contacter ○, contacté ◔, devis reçu ◑, réservé ●, payé ● coché) ; écarté : cercle barré.
import type { StatutPrestataire } from '~/composables/mariage/usePrestatairesMariage'
import { libelleStatut } from '~/composables/mariage/usePrestatairesMariage'
defineProps<{ statut: StatutPrestataire; seul?: boolean }>()
</script>

<template>
  <span class="sp" :class="`sp--${statut}`">
    <svg class="sp__signe" viewBox="0 0 12 12" aria-hidden="true">
      <circle cx="6" cy="6" r="4.4" />
      <path v-if="statut === 'contacte'" class="plein" d="M6 1.6A4.4 4.4 0 0 1 10.4 6H6z" />
      <path v-else-if="statut === 'devis_recu'" class="plein" d="M6 1.6a4.4 4.4 0 0 1 0 8.8z" />
      <circle v-else-if="statut === 'reserve' || statut === 'paye'" class="plein" cx="6" cy="6" r="4.4" />
      <path v-else-if="statut === 'ecarte'" d="M2.9 9.1 9.1 2.9" />
      <path v-if="statut === 'paye'" class="coche" d="M3.9 6.2 5.4 7.6 8.2 4.5" />
    </svg>
    <span v-if="!seul" class="sp__texte">{{ libelleStatut(statut) }}</span>
  </span>
</template>

<style scoped>
.sp { display: inline-flex; align-items: center; gap: 7px; font-size: 13.5px; white-space: nowrap; color: var(--encre); }
.sp__signe { width: 13px; height: 13px; flex-shrink: 0; fill: none; stroke: currentColor; stroke-width: 1.2; }
.sp__signe .plein { fill: currentColor; stroke: none; }
.sp__signe .coche { stroke: var(--papier-clair); stroke-width: 1.3; stroke-linecap: round; stroke-linejoin: round; }
.sp--a_contacter .sp__signe { color: var(--sable); }
.sp--a_contacter .sp__texte { color: var(--terre); }
.sp--contacte .sp__signe { color: var(--terre); }
.sp--devis_recu .sp__signe { color: var(--ocre); }
.sp--reserve .sp__signe { color: var(--sauge); }
.sp--paye .sp__signe { color: var(--sauge-fonce); }
.sp--ecarte .sp__signe { color: var(--brique); }
.sp--ecarte .sp__texte { color: var(--terre); }
</style>
