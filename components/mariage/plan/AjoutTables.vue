<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// « Ajouter plusieurs tables » : combien, de combien de places, quelle forme, à partir de quel numéro.
// Les tables sont ensuite posées proprement, en grille, dans un espace libre de la salle.
const props = defineProps<{ ouvert: boolean; prochainNumero: number }>()
const emit = defineEmits<{ fermer: []; creer: [pD: { nombre: number; places: number; forme: 'ronde' | 'rectangle'; debut: number; prefixe: string }] }>()

const lForm = reactive({ nombre: 4, places: 8, forme: 'ronde' as 'ronde' | 'rectangle', debut: 1, prefixe: 'Table' })
watch(() => props.ouvert, (pO) => { if (pO) lForm.debut = props.prochainNumero }, { immediate: true })
const borne = (pV: unknown, pMin: number, pMax: number, pDefaut: number) => { const lN = Math.round(Number(pV)); return Number.isFinite(lN) ? Math.min(pMax, Math.max(pMin, lN)) : pDefaut }
const lApercu = computed(() => {
  const lN = borne(lForm.nombre, 1, 30, 1), lP = borne(lForm.places, 1, 20, 8), lD = borne(lForm.debut, 0, 999, 1)
  const lPre = lForm.prefixe.trim() || 'Table'
  return { n: lN, places: lN * lP, de: `${lPre} ${lD}`, a: `${lPre} ${lD + lN - 1}` }
})
function valider() {
  emit('creer', { nombre: borne(lForm.nombre, 1, 30, 1), places: borne(lForm.places, 1, 20, 8), forme: lForm.forme, debut: borne(lForm.debut, 0, 999, 1), prefixe: lForm.prefixe.trim() || 'Table' })
}
</script>

<template>
  <MFenetre :ouvert="ouvert" titre="Ajouter plusieurs tables" :largeur="460" @fermer="emit('fermer')">
    <form class="at" @submit.prevent="valider">
      <div class="at__grille">
        <MChamp v-model="lForm.nombre" type="number" libelle="Combien" :min="1" :max="30" compact />
        <MChamp v-model="lForm.places" type="number" libelle="Places chacune" :min="1" :max="20" compact />
        <MChamp v-model="lForm.prefixe" libelle="Nommées" compact autocomplete="off" />
        <MChamp v-model="lForm.debut" type="number" libelle="À partir du n°" :min="0" compact />
      </div>
      <div class="at__formes" role="radiogroup" aria-label="Forme">
        <button v-for="lF in (['ronde', 'rectangle'] as const)" :key="lF" type="button" role="radio" :aria-checked="lForm.forme === lF" class="at__forme" :class="{ actif: lForm.forme === lF }" @click="lForm.forme = lF">
          <svg viewBox="0 0 60 40" aria-hidden="true">
            <template v-if="lF === 'ronde'"><circle cx="30" cy="20" r="11" /><circle v-for="lK in 8" :key="lK" :cx="30 + 17 * Math.cos((lK * Math.PI) / 4)" :cy="20 + 17 * Math.sin((lK * Math.PI) / 4)" r="2.6" /></template>
            <template v-else><rect x="12" y="13" width="36" height="14" /><circle v-for="lK in 4" :key="`h${lK}`" :cx="8 + lK * 9" cy="7" r="2.6" /><circle v-for="lK in 4" :key="`b${lK}`" :cx="8 + lK * 9" cy="33" r="2.6" /></template>
          </svg>
          {{ lF === 'ronde' ? 'Rondes' : 'Rectangulaires' }}
        </button>
      </div>
      <p class="at__apercu">
        {{ lApercu.n > 1 ? `De « ${lApercu.de} » à « ${lApercu.a} »` : `« ${lApercu.de} »` }}, <b>{{ lApercu.places }}</b> places en tout.
      </p>
      <button type="submit" hidden />
    </form>
    <template #pied>
      <MBouton variante="trait" @click="emit('fermer')">Annuler</MBouton>
      <MBouton icone="plus" @click="valider">Ajouter {{ lApercu.n > 1 ? `les ${lApercu.n} tables` : 'la table' }}</MBouton>
    </template>
  </MFenetre>
</template>

<style scoped>
.at { display: flex; flex-direction: column; gap: 18px; color: var(--encre); }
.at__grille { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 18px; }
.at__formes { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.at__forme { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px 6px 8px; background: transparent; border: 1px solid var(--lin); border-radius: var(--r); font: inherit; font-size: 13px; color: var(--terre); transition: border-color var(--transition), box-shadow var(--transition); }
.at__forme svg { width: 60px; height: 40px; fill: var(--papier-clair); stroke: var(--brun); stroke-width: 1; }
.at__forme:hover { border-color: var(--lin-fonce); }
.at__forme.actif { border-color: var(--encre); color: var(--encre); box-shadow: inset 0 0 0 1px var(--encre); background: var(--papier-clair); }
.at__apercu { font-family: var(--f-titre); font-style: italic; font-size: 16px; color: var(--terre); }
.at__apercu b { font-style: normal; font-weight: 500; color: var(--encre); }
</style>
