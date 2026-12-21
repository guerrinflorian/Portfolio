<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Une table du plan : ronde (places en cercle) ou rectangulaire (places sur les deux longs côtés).
// Places occupées : initiales cerclées selon le mode de couleur ; places des mariés en double filet.
// Option « prénoms » : chaque prénom s'écrit hors du siège, dans le prolongement du rayon (jamais l'un sur l'autre).
// Le plateau indique l'état d'un coup d'œil : complète (sauge), vide (pointillé), sinon le nombre de places libres.
import type { TableMariage } from '~/composables/mariage/useTablesMariage'
import type { Invite } from '~/composables/mariage/useInvitesMariage'
import { geometrieTable, RAYON_SIEGE } from '~/composables/mariage/plan/geometrie'

const props = defineProps<{
  table: TableMariage
  sieges: (Invite | null)[]          // index = numéro de place
  survol: string | null              // cible survolée pendant un glisser (« siege:2:4 », « table:2: »)
  couleur: (pI: Invite) => string    // renvoie une couleur CSS
  choisie?: boolean
  modeToucher?: boolean              // un invité est « en main » : les places vides s'allument
  prenoms?: boolean
  lies?: Set<number>                 // invités à mettre en évidence (même foyer que celui survolé)
  renommage?: boolean                // champ de renommage ouvert sur le plateau
  fixe?: boolean                     // pas de rotation (vue grille, téléphone)
}>()
const emit = defineEmits<{
  glisserInvite: [pE: PointerEvent, pI: Invite]
  deplacer: [pE: PointerEvent]
  ouvrir: []
  renommer: []
  renomme: [pNom: string | null]
  clicSiege: [pPlace: number, pI: Invite | null]
  survolSiege: [pI: Invite | null, pEl: HTMLElement | null]
}>()

const lRot = computed(() => (props.fixe ? 0 : props.table.rotation || 0))
const lGeo = computed(() => geometrieTable(props.table.capacite, props.table.forme))
const lAssis = computed(() => props.sieges.filter(Boolean).length)
const lLibres = computed(() => props.table.capacite - lAssis.value)
const lEtat = computed(() => (lAssis.value === 0 ? 'vide' : lLibres.value <= 0 ? 'pleine' : 'partielle'))

// Prénoms autour de la table : position au-delà du siège, orientation lisible (jamais à l'envers)
const lEtiquettes = computed(() => {
  if (!props.prenoms) return []
  const lPrenoms = props.sieges.filter(Boolean).map((pI) => pI!.prenom)
  return lGeo.value.places.map((pP, pI) => {
    const lInv = props.sieges[pI]
    if (!lInv) return null
    // Rectangle : léger biais pour que les voisins ne se touchent pas
    const lLocal = props.table.forme === 'rectangle' ? pP.angle + (pP.angle < 0 ? 38 : -38) : pP.angle
    const lAbs = ((((lLocal + lRot.value) % 360) + 540) % 360) - 180   // -180..180
    const lRetourne = Math.abs(lAbs) > 90
    const lRad = (lLocal * Math.PI) / 180
    const lD = RAYON_SIEGE + 5
    const lDouble = lPrenoms.filter((pX) => pX === lInv.prenom).length > 1
    // Sièges du haut et du bas d'une table ronde (≤ 12 places) : prénom écrit à l'horizontale, au-dessus / au-dessous
    const lAbsRad = ((pP.angle + lRot.value) * Math.PI) / 180
    if (props.table.forme === 'ronde' && props.table.capacite <= 12 && Math.abs(Math.sin(lAbsRad)) > 0.92) {
      return {
        x: pP.x + Math.cos(lRad) * (RAYON_SIEGE + 9), y: pP.y + Math.sin(lRad) * (RAYON_SIEGE + 9),
        angle: -lRot.value, retourne: false, horizontal: true,
        texte: lDouble && lInv.nom ? `${lInv.prenom} ${lInv.nom.charAt(0)}.` : lInv.prenom,
        teinte: props.couleur(lInv), marie: !!lInv.estMarie,
      }
    }
    return {
      horizontal: false,
      x: pP.x + Math.cos(lRad) * lD, y: pP.y + Math.sin(lRad) * lD,
      angle: lLocal + (lRetourne ? 180 : 0), retourne: lRetourne,
      texte: lDouble && lInv.nom ? `${lInv.prenom} ${lInv.nom.charAt(0)}.` : lInv.prenom,
      teinte: props.couleur(lInv), marie: !!lInv.estMarie,
    }
  })
})

// Renommage sur le plateau
const lNom = ref('')
const lChamp = ref<HTMLInputElement | null>(null)
watch(() => props.renommage, (pR) => { if (pR) { lNom.value = props.table.nom; nextTick(() => { lChamp.value?.focus(); lChamp.value?.select() }) } })
let lValide = false
function valider() { if (lValide) return; lValide = true; emit('renomme', lNom.value.trim() || null); setTimeout(() => { lValide = false }, 50) }
function annuler() { lValide = true; emit('renomme', null); setTimeout(() => { lValide = false }, 50) }

function survol(pI: number, pE: MouseEvent | null) { emit('survolSiege', pE ? props.sieges[pI] : null, pE ? (pE.currentTarget as HTMLElement) : null) }
defineExpose({ geo: lGeo })
</script>

<template>
  <div
    class="tp" :class="[`tp--${lEtat}`, { 'tp--choisie': choisie, 'tp--toucher': modeToucher, 'tp--prenoms': prenoms }]"
    :style="{ width: `${lGeo.boite.l}px`, height: `${lGeo.boite.h}px`, transform: `rotate(${lRot}deg)` }"
  >
    <div
      class="tp__corps" :class="{ 'tp__corps--rond': lGeo.corps.rond, 'tp__corps--survol': survol === `table:${table.id}:` }"
      data-cible="table" :data-table="table.id"
      :style="{ left: `${lGeo.corps.x}px`, top: `${lGeo.corps.y}px`, width: `${lGeo.corps.l}px`, height: `${lGeo.corps.h}px` }"
      @pointerdown="emit('deplacer', $event)"
      @click="emit('ouvrir')"
    >
      <div class="tp__texte" :style="{ transform: `rotate(${-lRot}deg)` }">
        <input
          v-if="renommage" ref="lChamp" v-model="lNom" class="tp__renommer" aria-label="Nom de la table" maxlength="100"
          @pointerdown.stop @click.stop @keydown.enter.prevent="valider" @keydown.esc.prevent.stop="annuler" @blur="valider"
        >
        <span v-else class="tp__nom" title="Double-cliquer pour renommer" @dblclick.stop="emit('renommer')">{{ table.nom }}</span>
        <span class="tp__compte">
          <template v-if="lEtat === 'pleine'"><MIcone nom="coche" :taille="11" /> complète</template>
          <template v-else-if="lEtat === 'vide'">{{ table.capacite }} places</template>
          <template v-else>{{ lLibres }} libre{{ lLibres > 1 ? 's' : '' }}</template>
        </span>
      </div>
    </div>

    <button
      v-for="(lP, lI) in lGeo.places" :key="lI" type="button"
      class="tp__siege"
      :class="{
        'tp__siege--pris': sieges[lI],
        'tp__siege--marie': sieges[lI]?.estMarie,
        'tp__siege--absent': sieges[lI]?.reponse && !sieges[lI]!.reponse!.presence,
        'tp__siege--survol': survol === `siege:${table.id}:${lI}`,
        'tp__siege--lie': sieges[lI] && lies?.has(sieges[lI]!.id),
      }"
      data-cible="siege" :data-table="table.id" :data-place="lI"
      :style="{ left: `${lP.x - RAYON_SIEGE}px`, top: `${lP.y - RAYON_SIEGE}px`, '--teinte': sieges[lI] ? couleur(sieges[lI]!) : undefined, transform: `rotate(${-lRot}deg)` }"
      :aria-label="sieges[lI] ? `${sieges[lI]!.prenom} ${sieges[lI]!.nom}${sieges[lI]!.estTemoin ? ', témoin' : ''}, place ${lI + 1}` : `Place ${lI + 1} libre`"
      @pointerdown.stop="sieges[lI] && emit('glisserInvite', $event, sieges[lI]!)"
      @click.stop="emit('clicSiege', lI, sieges[lI])"
      @mouseenter="survol(lI, $event)" @mouseleave="survol(lI, null)"
    >
      <Transition name="tp-pose" mode="out-in">
        <span v-if="sieges[lI]" :key="sieges[lI]!.id" class="tp__ini">{{ initiales(sieges[lI]!.prenom, sieges[lI]!.nom) }}</span>
      </Transition>
      <span v-if="sieges[lI]?.estTemoin" class="tp__temoin" title="Témoin"><MIcone nom="temoin" :taille="10" :trait="1.6" /></span>
    </button>

    <template v-for="(lE, lI) in lEtiquettes" :key="`e${lI}`">
      <span
        v-if="lE" class="tp__prenom" :class="{ 'tp__prenom--retourne': lE.retourne, 'tp__prenom--marie': lE.marie, 'tp__prenom--horizontal': lE.horizontal }"
        :style="{ left: `${lE.x}px`, top: `${lE.y}px`, transform: `${lE.horizontal ? 'translate(-50%, -50%)' : lE.retourne ? 'translate(-100%, -50%)' : 'translate(0, -50%)'} rotate(${lE.angle}deg)`, '--teinte': lE.teinte }"
      >{{ lE.texte }}</span>
    </template>
  </div>
</template>

<style scoped>
.tp { position: relative; }
.tp__corps {
  position: absolute; display: grid; place-items: center;
  background: var(--papier-clair); border: 1px solid var(--lin-fonce); border-radius: var(--r);
  box-shadow: 0 1px 0 rgba(90, 63, 46, 0.06), 0 12px 20px -16px rgba(51, 37, 27, 0.5);
  cursor: grab; touch-action: none; user-select: none; text-align: center; padding: 4px;
  transition: border-color var(--transition), background var(--transition), box-shadow var(--transition);
}
.tp__corps--rond { border-radius: 50%; }
.tp__corps:hover { border-color: var(--brun); }
.tp--vide .tp__corps { border-style: dashed; background: color-mix(in srgb, var(--papier-clair) 60%, transparent); }
.tp--pleine .tp__corps { border-color: var(--sauge-fonce); }
.tp--choisie .tp__corps { border-color: var(--encre); border-style: solid; box-shadow: 0 0 0 3px var(--papier), 0 0 0 4px var(--sauge-fonce), 0 12px 20px -16px rgba(51, 37, 27, 0.5); }
.tp__corps--survol { background: var(--sauge-pale); border-color: var(--sauge-fonce); }
.tp__texte { display: flex; flex-direction: column; align-items: center; gap: 1px; max-width: 100%; }
.tp__nom { font-family: var(--f-titre); font-style: italic; font-size: 16px; line-height: 1.05; color: var(--encre); max-width: 104px; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.tp__renommer { width: 110px; border: 0; border-bottom: 1px solid var(--brun); background: transparent; outline: 0; text-align: center; font-family: var(--f-titre); font-style: italic; font-size: 16px; color: var(--encre); padding: 0 0 1px; }
.tp__compte { display: inline-flex; align-items: center; gap: 3px; font-size: 10px; letter-spacing: 0.1em; color: var(--terre); font-variant-numeric: tabular-nums; white-space: nowrap; }
.tp--pleine .tp__compte { color: var(--sauge-fonce); }
.tp--vide .tp__compte { color: var(--sable); }

.tp__siege {
  position: absolute; width: 30px; height: 30px; border-radius: 50%; padding: 0;
  display: grid; place-items: center;
  font: 500 10.5px/1 var(--f-texte); letter-spacing: 0.04em; color: var(--teinte, var(--brun));
  background: var(--papier); border: 1px dashed var(--lin-fonce);
  touch-action: none; user-select: none;
  transition: background var(--transition), border-color var(--transition), box-shadow 220ms ease;
}
/* Zone de toucher plus large que le dessin */
.tp__siege::before { content: ''; position: absolute; inset: -5px; border-radius: 50%; }
.tp__siege:hover { border-color: var(--brun); }
.tp__siege--pris { background: var(--papier-clair); border: 1.5px solid var(--teinte, var(--brun)); cursor: grab; }
.tp__siege--marie { border: 3px double var(--teinte, var(--brun)); font-family: var(--f-titre); font-style: italic; font-size: 12px; }
.tp__siege--absent { border-color: var(--brique); color: var(--brique); background: repeating-linear-gradient(-45deg, var(--papier-clair) 0 3px, var(--brique-pale) 3px 5px); }
.tp__siege--survol { background: var(--sauge-pale); border: 1.5px solid var(--sauge-fonce); box-shadow: 0 0 0 3px rgba(138, 154, 124, 0.25); }
.tp__siege--lie { box-shadow: 0 0 0 3px var(--papier-clair), 0 0 0 4.5px var(--sauge); }
.tp--toucher .tp__siege:not(.tp__siege--pris) { border-style: solid; border-color: var(--sauge); background: var(--sauge-pale); }
.tp__ini { display: block; }
/* Témoin : petit ruban en coin du siège */
.tp__temoin { position: absolute; top: -5px; right: -5px; width: 14px; height: 14px; display: grid; place-items: center; border-radius: 50%; background: var(--papier-clair); border: 1px solid #8a6420; color: #8a6420; pointer-events: none; }

/* Pose d'un invité : il « tombe » doucement sur sa place */
.tp-pose-enter-active { transition: transform 260ms cubic-bezier(0.2, 0.9, 0.3, 1.3), opacity 200ms ease; }
.tp-pose-leave-active { transition: opacity 120ms ease; }
.tp-pose-enter-from { transform: scale(0.4); opacity: 0; }
.tp-pose-leave-to { opacity: 0; }

/* Prénoms autour de la table */
.tp__prenom {
  position: absolute; z-index: 1; transform-origin: 0 50%; pointer-events: none; white-space: nowrap;
  font-size: 11px; line-height: 1; color: var(--encre); padding: 1px 3px;
  background: color-mix(in srgb, var(--papier-clair) 82%, transparent); border-radius: 1px;
}
.tp__prenom--retourne { transform-origin: 100% 50%; }
.tp__prenom--horizontal { transform-origin: 50% 50%; }
.tp__prenom--marie { font-family: var(--f-titre); font-style: italic; font-size: 13px; color: var(--teinte); }
</style>
