<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Les deux notes d'un critère : la mienne se touche, celle de l'autre se lit. À défaut, la note calculée (prix, route).
import type { NoteCritere } from '~/composables/mariage/useLieuxMariage'
import { noteLisible } from '~/composables/mariage/useLieuxMariage'
const props = defineProps<{ notes: Record<string, number> | undefined; bilan?: NoteCritere & { inconnue?: boolean }; enLigne?: boolean }>()
const emit = defineEmits<{ noter: [pN: number | null] }>()
const { utilisateur } = useSessionMariage()
const lMoi = computed(() => utilisateur.value?.identifiant ?? '')
const lAutre = computed(() => (lMoi.value === 'florian' ? 'lisa' : 'florian'))
</script>

<template>
  <div class="nd" :class="{ 'nd--ligne': enLigne }">
    <span class="nd__ligne"><MCote :cote="lMoi" /><NoteEtoiles :model-value="props.notes?.[lMoi] ?? null" modifiable :taille="17" @update:model-value="(pN) => emit('noter', pN)" /></span>
    <span class="nd__ligne nd__ligne--autre"><MCote :cote="lAutre" /><NoteEtoiles v-if="props.notes?.[lAutre]" :model-value="props.notes[lAutre]" :taille="17" class="nd__lue" /><i v-else>pas encore de note</i></span>
    <span v-if="bilan?.calculee && bilan.valeur != null" class="nd__calcul">{{ bilan.inconnue ? 'info à demander, compte' : 'calculé :' }} {{ noteLisible(bilan.valeur) }}</span>
  </div>
</template>

<style scoped>
.nd { display: flex; flex-direction: column; gap: 2px; align-items: flex-start; }
.nd--ligne { flex-direction: row; flex-wrap: wrap; align-items: center; gap: 0 16px; }
.nd__ligne { display: inline-flex; align-items: center; gap: 6px; min-height: 28px; }
.nd__ligne--autre i { font-family: var(--f-titre); font-size: 14.5px; color: var(--terre); }
.nd__lue { padding-left: 2px; gap: 5px; }
.nd__calcul { font-size: 12px; color: var(--sauge-fonce); }
</style>
