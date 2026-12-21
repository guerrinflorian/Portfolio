<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Statut sous forme d'un signe tracé + texte : plein (sauge) = oui, barré (brique) = non,
// cercle creux = en attente, demi-plein (ocre) = peut-être, losange = envoyé, œil = vu.

defineProps<{ sorte: 'oui' | 'non' | 'attente' | 'peut_etre' | 'sur' | 'envoye' | 'vu' | 'neutre'; texte?: string; seul?: boolean }>()
</script>

<template>
  <span class="m-statut" :class="`m-statut--${sorte}`">
    <svg class="m-statut__signe" viewBox="0 0 12 12" aria-hidden="true">
      <circle v-if="sorte === 'oui' || sorte === 'sur'" cx="6" cy="6" r="4.2" />
      <g v-else-if="sorte === 'non'"><circle cx="6" cy="6" r="4.2" /><path d="M3.2 8.8 8.8 3.2" /></g>
      <g v-else-if="sorte === 'peut_etre'"><circle cx="6" cy="6" r="4.2" /><path d="M6 1.8a4.2 4.2 0 0 1 0 8.4z" class="plein" /></g>
      <path v-else-if="sorte === 'envoye'" d="M6 1.5 10.5 6 6 10.5 1.5 6z" />
      <g v-else-if="sorte === 'vu'"><path d="M1 6s2-3.2 5-3.2S11 6 11 6 9 9.2 6 9.2 1 6 1 6Z" /><circle cx="6" cy="6" r="1.4" class="plein" /></g>
      <circle v-else cx="6" cy="6" r="4.2" />
    </svg>
    <span v-if="!seul && texte" class="m-statut__texte">{{ texte }}</span>
  </span>
</template>

<style scoped>
.m-statut { display: inline-flex; align-items: center; gap: 7px; font-size: 13.5px; white-space: nowrap; color: var(--encre); }
.m-statut__signe { width: 12px; height: 12px; flex-shrink: 0; fill: none; stroke: currentColor; stroke-width: 1.3; }
.m-statut__signe .plein { fill: currentColor; stroke: none; }
.m-statut--oui .m-statut__signe, .m-statut--sur .m-statut__signe { color: var(--sauge-fonce); fill: var(--sauge); }
.m-statut--non .m-statut__signe { color: var(--brique); }
.m-statut--attente .m-statut__signe, .m-statut--neutre .m-statut__signe { color: var(--sable); }
.m-statut--peut_etre .m-statut__signe { color: var(--ocre); }
.m-statut--envoye .m-statut__signe { color: var(--brun); }
.m-statut--vu .m-statut__signe { color: var(--terre); }
.m-statut--attente .m-statut__texte, .m-statut--neutre .m-statut__texte { color: var(--terre); }
</style>
