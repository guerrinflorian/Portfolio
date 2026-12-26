<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Où en est un traiteur : le même signe qui se remplit que pour les lieux.
import type { StatutTraiteur } from '~/composables/mariage/useTraiteursMariage'
import { STATUTS_TRAITEUR } from '~/composables/mariage/useTraiteursMariage'
import { libelleDe } from '~/composables/mariage/useLieuxMariage'
const props = defineProps<{ statut: StatutTraiteur }>()
const lSigne = computed(() => ({ a_contacter: 'a_contacter', contacte: 'contacte', devis_recu: 'visite_prevue', degustation: 'visite', retenu: 'retenu', ecarte: 'ecarte' } as const)[props.statut])
</script>

<template><span class="st"><StatutLieu :statut="lSigne" seul />{{ libelleDe(STATUTS_TRAITEUR, statut) }}</span></template>

<style scoped>.st { display: inline-flex; align-items: center; gap: 7px; font-size: 13.5px; white-space: nowrap; color: var(--encre); }</style>
