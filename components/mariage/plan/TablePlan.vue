<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Une table du plan : ronde (places en cercle) ou rectangulaire (places sur les deux longs côtés).
// Les places occupées montrent les initiales, cerclées selon le mode de couleur (côté / type / réponse).
import type { TableMariage } from '~/composables/mariage/useTablesMariage'
import type { Invite } from '~/composables/mariage/useInvitesMariage'

const props = defineProps<{
  table: TableMariage
  sieges: (Invite | null)[]          // index = numéro de place
  survol: string | null
  couleur: (pI: Invite) => string    // renvoie une couleur CSS
  choisie?: boolean
  modeToucher?: boolean              // un invité est « en main » : les places vides s'allument
}>()
const emit = defineEmits<{
  glisserInvite: [pE: PointerEvent, pI: Invite]
  deplacer: [pE: PointerEvent]
  ouvrir: []
  clicSiege: [pPlace: number, pI: Invite | null]
}>()

const mSiege = 15 // rayon d'une place
const lGeo = computed(() => {
  const lN = props.table.capacite
  if (props.table.forme === 'rectangle') {
    const lHaut = Math.ceil(lN / 2)
    const lLarg = Math.max(2, lHaut) * 40 + 16
    const lHautTable = 58
    const lBoite = { l: lLarg + 8, h: lHautTable + 4 * mSiege + 14 }
    const lPlaces = Array.from({ length: lN }, (_, pI) => {
      const lHautRang = pI < lHaut
      const lIndex = lHautRang ? pI : pI - lHaut
      const lNbRang = lHautRang ? lHaut : lN - lHaut
      const lPas = lLarg / lNbRang
      return { x: lBoite.l / 2 - lLarg / 2 + lPas * (lIndex + 0.5), y: lHautRang ? mSiege + 2 : lBoite.h - mSiege - 2 }
    })
    return { boite: lBoite, corps: { x: lBoite.l / 2 - lLarg / 2, y: 2 * mSiege + 7, l: lLarg, h: lHautTable, rond: false }, places: lPlaces }
  }
  const lR = Math.max(36, 16 + lN * 4.4)
  const lD = lR + mSiege + 6
  const lTaille = 2 * (lD + mSiege) + 4
  const lPlaces = Array.from({ length: lN }, (_, pI) => {
    const lA = -Math.PI / 2 + (pI * 2 * Math.PI) / lN
    return { x: lTaille / 2 + lD * Math.cos(lA), y: lTaille / 2 + lD * Math.sin(lA) }
  })
  return { boite: { l: lTaille, h: lTaille }, corps: { x: lTaille / 2 - lR, y: lTaille / 2 - lR, l: 2 * lR, h: 2 * lR, rond: true }, places: lPlaces }
})
const lAssis = computed(() => props.sieges.filter(Boolean).length)
defineExpose({ geo: lGeo })
</script>

<template>
  <div
    class="tp" :class="{ 'tp--choisie': choisie, 'tp--toucher': modeToucher }"
    :style="{ width: `${lGeo.boite.l}px`, height: `${lGeo.boite.h}px`, transform: `rotate(${table.rotation || 0}deg)` }"
  >
    <div
      class="tp__corps" :class="{ 'tp__corps--rond': lGeo.corps.rond, 'tp__corps--survol': survol === `table:${table.id}:` }"
      data-cible="table" :data-table="table.id"
      :style="{ left: `${lGeo.corps.x}px`, top: `${lGeo.corps.y}px`, width: `${lGeo.corps.l}px`, height: `${lGeo.corps.h}px` }"
      @pointerdown="emit('deplacer', $event)"
      @click="emit('ouvrir')"
    >
      <span class="tp__nom" :style="{ transform: `rotate(${-(table.rotation || 0)}deg)` }">{{ table.nom }}</span>
      <span class="tp__compte" :class="{ 'tp__compte--plein': lAssis === table.capacite }" :style="{ transform: `rotate(${-(table.rotation || 0)}deg)` }">{{ lAssis }}/{{ table.capacite }}</span>
    </div>

    <button
      v-for="(lP, lI) in lGeo.places" :key="lI" type="button"
      class="tp__siege"
      :class="{
        'tp__siege--pris': sieges[lI],
        'tp__siege--absent': sieges[lI]?.reponse && !sieges[lI]!.reponse!.presence,
        'tp__siege--survol': survol === `siege:${table.id}:${lI}`,
      }"
      data-cible="siege" :data-table="table.id" :data-place="lI"
      :style="{ left: `${lP.x - mSiege}px`, top: `${lP.y - mSiege}px`, '--teinte': sieges[lI] ? couleur(sieges[lI]!) : undefined, transform: `rotate(${-(table.rotation || 0)}deg)` }"
      :title="sieges[lI] ? `${sieges[lI]!.prenom} ${sieges[lI]!.nom}` : `Place ${lI + 1} libre`"
      @pointerdown.stop="sieges[lI] && emit('glisserInvite', $event, sieges[lI]!)"
      @click.stop="emit('clicSiege', lI, sieges[lI])"
    >
      {{ sieges[lI] ? initiales(sieges[lI]!.prenom, sieges[lI]!.nom) : '' }}
    </button>
  </div>
</template>

<style scoped>
.tp { position: relative; }
.tp__corps {
  position: absolute; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px;
  background: var(--papier-clair); border: 1px solid var(--lin-fonce); border-radius: var(--r);
  box-shadow: 0 1px 0 rgba(90, 63, 46, 0.06), 0 12px 20px -16px rgba(51, 37, 27, 0.5);
  cursor: grab; touch-action: none; user-select: none; text-align: center; padding: 4px;
  transition: border-color var(--transition), background var(--transition), box-shadow var(--transition);
}
.tp__corps--rond { border-radius: 50%; }
.tp__corps:hover { border-color: var(--brun); }
.tp--choisie .tp__corps { border-color: var(--encre); box-shadow: 0 0 0 3px var(--papier), 0 0 0 4px var(--sauge-fonce), 0 12px 20px -16px rgba(51, 37, 27, 0.5); }
.tp__corps--survol { background: var(--sauge-pale); border-color: var(--sauge-fonce); }
.tp__nom { font-family: var(--f-titre); font-style: italic; font-size: 16px; line-height: 1.05; color: var(--encre); max-width: 90%; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.tp__compte { font-size: 10px; letter-spacing: 0.12em; color: var(--terre); font-variant-numeric: tabular-nums; }
.tp__compte--plein { color: var(--sauge-fonce); }

.tp__siege {
  position: absolute; width: 30px; height: 30px; border-radius: 50%; padding: 0;
  display: grid; place-items: center;
  font: 500 10.5px/1 var(--f-texte); letter-spacing: 0.04em; color: var(--teinte, var(--brun));
  background: var(--papier); border: 1px dashed var(--lin-fonce);
  touch-action: none; user-select: none;
  transition: background var(--transition), border-color var(--transition), box-shadow var(--transition);
}
.tp__siege:hover { border-color: var(--brun); }
.tp__siege--pris { background: var(--papier-clair); border: 1.5px solid var(--teinte, var(--brun)); cursor: grab; }
.tp__siege--absent { border-color: var(--brique); color: var(--brique); background: repeating-linear-gradient(-45deg, var(--papier-clair) 0 3px, var(--brique-pale) 3px 5px); }
.tp__siege--survol { background: var(--sauge-pale); border: 1.5px solid var(--sauge-fonce); box-shadow: 0 0 0 3px rgba(138, 154, 124, 0.25); }
.tp--toucher .tp__siege:not(.tp__siege--pris) { border-style: solid; border-color: var(--sauge); background: var(--sauge-pale); }
</style>
