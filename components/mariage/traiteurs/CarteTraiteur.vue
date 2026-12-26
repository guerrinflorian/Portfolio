<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Un traiteur dans la liste : prix, coût ramené à notre nombre, ce qu'il apporte, avis, et la note rapide de chacun.
import type { BilanTraiteur, CritereTraiteur, ReglagesTraiteurs, StatutTraiteur } from '~/composables/mariage/useTraiteursMariage'
import { APPORTS, FORMATS, MENU_TYPES, STATUTS_TRAITEUR, prixLisible } from '~/composables/mariage/useTraiteursMariage'
import { dureeRoute, libelleDe, noteLisible } from '~/composables/mariage/useLieuxMariage'
const props = defineProps<{ bilan: BilanTraiteur; criteres: CritereTraiteur[]; reglages: ReglagesTraiteurs; compare: boolean }>()
const emit = defineEmits<{ ouvrir: [pOnglet?: string]; statut: [pS: StatutTraiteur]; coeur: []; comparer: []; noter: [pCritere: number, pN: number | null] }>()
const lT = computed(() => props.bilan.traiteur)
const lCout = computed(() => props.bilan.cout)
const lRapides = computed(() => props.criteres.filter((pC) => pC.surCarte))
const lTropPetits = computed(() => lT.value.convivesMin != null && lT.value.convivesMin > props.reglages.convives)
const lBase = computed(() => {
  if (lT.value.prixPersonne == null) return ''
  const lSource = { affiche: 'son tarif', annuaire: 'vu sur un annuaire', avis: 'cité par un client', devis: 'notre devis', inconnu: '' }[lT.value.prixBase]
  return [lSource, lT.value.prixAnnee].filter(Boolean).join(' ')
})
const lFormats = computed(() => lT.value.formats.map((pF) => libelleDe(FORMATS, pF).toLowerCase()).join(', '))
</script>

<template>
  <article class="ct feuillet" :class="{ 'ct--ecarte': lT.statut === 'ecarte' }">
    <button type="button" class="ct__image" :class="{ 'ct__image--vide': !lT.photos.length }" :aria-label="`Ouvrir ${lT.nom}`" @click="emit('ouvrir')">
      <img v-if="lT.photos.length" :src="lT.photos[0].url" alt="" loading="lazy">
      <svg v-else viewBox="0 0 120 90" aria-hidden="true">
        <path d="M18 66h84M24 66a36 36 0 0 1 72 0M60 30v-5M56 22a4 4 0 1 1 8 0 4 4 0 0 1-8 0M12 72h96M36 58a25 25 0 0 1 15-18" />
      </svg>
      <span v-if="bilan.rang" class="ct__rang">{{ bilan.rang }}<sup>{{ bilan.rang === 1 ? 'er' : 'e' }}</sup></span>
    </button>

    <div class="ct__corps">
      <header class="ct__tete">
        <div class="pousse">
          <button type="button" class="ct__nom" @click="emit('ouvrir')">{{ lT.nom }}</button>
          <p class="ct__commune">{{ lT.commune || 'commune à préciser' }}<template v-if="lT.dureeMin != null">, à {{ dureeRoute(lT.dureeMin) }} du château</template></p>
        </div>
        <button type="button" class="ct__coeur" :class="{ 'ct__coeur--oui': lT.coupDeCoeur }" :title="lT.coupDeCoeur ? 'Retirer le coup de cœur' : 'Coup de cœur'" :aria-pressed="lT.coupDeCoeur" @click="emit('coeur')"><MIcone nom="coeur" :taille="20" /></button>
      </header>

      <div class="ct__etat">
        <MChoixDiscret :model-value="lT.statut" :options="STATUTS_TRAITEUR" titre="Où en est-on" @update:model-value="(pV) => emit('statut', pV)"><StatutTraiteur :statut="lT.statut" /></MChoixDiscret>
        <span v-if="lT.dejaVenu" class="ct__venu" :title="lT.dejaVenuDetail"><MIcone nom="coche" :taille="14" />Déjà venu au château</span>
        <span v-if="lT.disponibilite === 'indisponible'" class="ct__pris">Pris à notre date</span>
        <span v-if="lTropPetits" class="ct__pris">{{ lT.convivesMin }} convives au minimum</span>
      </div>

      <dl class="ct__faits">
        <div><dt>Prix par personne</dt><dd :class="{ 'ct__flou': lT.prixPersonne == null }">{{ prixLisible(lT) }}<small>{{ lBase }}</small></dd></div>
        <div><dt>Pour {{ reglages.convives }}, service et table compris</dt><dd :class="{ 'ct__flou': lCout.total == null }">{{ lCout.total == null ? 'à demander' : euros(lCout.total) }}<small v-if="lCout.estime">dont {{ euros(lCout.estime) }} estimés</small><small v-else-if="lCout.devis">devis reçu</small></dd></div>
        <div><dt>Avis</dt><dd :class="{ 'ct__flou': lT.avisNote == null }">{{ lT.avisNote == null ? 'aucun trouvé' : `${noteLisible(lT.avisNote)} sur 5` }}<small v-if="lT.avisNombre">{{ pluriel(lT.avisNombre, 'avis', 'avis') }}</small></dd></div>
        <div><dt>Menus</dt><dd class="ct__texte">{{ libelleDe(MENU_TYPES, lT.menuType) }}<small v-if="lFormats">{{ lFormats }}</small></dd></div>
      </dl>

      <div class="ct__apports">
        <SigneFourni nom="Matériel de cuisine" :etat="lT.materiel" materiel :detail="lT.materielDetail" />
        <SigneFourni v-for="lA in APPORTS" :key="lA.cle" :nom="lA.libelle" :etat="lT[lA.cle]" :detail="lT[`${lA.cle}Detail`]" />
      </div>

      <footer class="ct__pied">
        <div v-for="lC in lRapides" :key="lC.id" class="ct__rapide"><span class="ct__critere">{{ lC.nom }}</span><NotesDuo en-ligne :notes="lT.notesCriteres[lC.id]" @noter="(pN) => emit('noter', lC.id, pN)" /></div>
        <span class="pousse" />
        <MCase :model-value="compare" @update:model-value="emit('comparer')">Comparer</MCase>
        <button type="button" class="ct__note" title="Voir et compléter les notes" @click="emit('ouvrir', 'notes')"><b>{{ bilan.score ?? '…' }}</b><span>sur 100<small>{{ bilan.notee ? 'avec nos notes' : 'calculé' }}</small></span></button>
      </footer>
    </div>
  </article>
</template>

<style scoped>
.ct { display: grid; grid-template-columns: 200px minmax(0, 1fr); overflow: hidden; }
.ct--ecarte { opacity: 0.62; }
.ct__image { position: relative; padding: 0; border: 0; border-right: 1px solid var(--lin); background: var(--papier-fonce); display: grid; place-items: center; overflow: hidden; }
.ct__image img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.ct__image svg { width: 112px; fill: none; stroke: var(--sable); stroke-width: 1.1; stroke-linejoin: round; stroke-linecap: round; }
.ct__rang { position: absolute; left: 0; top: 14px; padding: 3px 12px 4px 14px; background: var(--papier-clair); border: 1px solid var(--lin-fonce); border-left: 0; font-family: var(--f-titre); font-size: 22px; line-height: 1.1; color: var(--encre); font-variant-numeric: lining-nums; }
.ct__rang sup { font-size: 12px; }
.ct__corps { display: flex; flex-direction: column; gap: 12px; padding: 16px 20px 12px; min-width: 0; }
.ct__tete { display: flex; align-items: flex-start; gap: 10px; }
.ct__nom { background: none; border: 0; padding: 0; text-align: left; font-family: var(--f-titre); font-weight: 500; font-size: 25px; line-height: 1.12; color: var(--encre); }
.ct__nom:hover { text-decoration: underline; text-decoration-thickness: 1px; text-decoration-color: var(--lin-fonce); text-underline-offset: 4px; }
.ct__commune { font-family: var(--f-titre); font-style: italic; font-size: 16px; color: var(--terre); }
.ct__coeur { width: 40px; height: 40px; margin: -6px -8px 0 0; display: grid; place-items: center; background: none; border: 0; color: var(--sable); }
.ct__coeur:hover, .ct__coeur--oui { color: var(--brique); }
.ct__coeur--oui :deep(path) { fill: color-mix(in srgb, var(--brique) 45%, transparent); }
.ct__etat { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 18px; font-size: 13.5px; color: var(--terre); }
.ct__venu { display: inline-flex; align-items: center; gap: 5px; color: var(--sauge-fonce); font-weight: 500; }
.ct__pris { color: var(--brique); }
.ct__faits { display: grid; grid-template-columns: 1fr 1.35fr 0.85fr 1.3fr; gap: 10px 18px; margin: 0; padding: 12px 0; border-top: 1px dashed var(--lin); border-bottom: 1px dashed var(--lin); }
.ct__faits dt { font-size: 11.5px; color: var(--terre); }
.ct__faits dd { margin: 0; font-size: 18px; font-variant-numeric: tabular-nums; }
.ct__faits dd small { display: block; font-size: 12px; color: var(--terre); }
.ct__faits .ct__texte { font-size: 14.5px; line-height: 1.4; }
.ct__faits .ct__flou { font-size: 14.5px; color: var(--terre); line-height: 1.8; }
.ct__apports { display: grid; grid-template-columns: 1.5fr repeat(5, 1fr); gap: 10px 14px; }
.ct__pied { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 20px; min-height: 40px; padding-top: 8px; border-top: 1px dashed var(--lin); font-size: 13.5px; }
.ct__rapide { display: flex; align-items: center; flex-wrap: wrap; gap: 2px 12px; }
.ct__critere { font-family: var(--f-titre); font-style: italic; font-size: 16px; color: var(--terre); }
.ct__note { display: inline-flex; align-items: center; gap: 8px; padding: 2px 0; background: none; border: 0; font: inherit; font-size: 13px; line-height: 1.2; text-align: left; color: var(--terre); }
.ct__note:hover span { color: var(--encre); text-decoration: underline; text-underline-offset: 3px; }
.ct__note small { display: block; font-size: 11.5px; }
.ct__note b { font-family: var(--f-titre); font-weight: 500; font-size: 32px; line-height: 1; color: var(--encre); font-variant-numeric: lining-nums; }
@media (max-width: 1180px) { .ct__apports { grid-template-columns: repeat(3, 1fr); } .ct { grid-template-columns: 160px minmax(0, 1fr); } }
@media (max-width: 900px) {
  .ct { grid-template-columns: 1fr; }
  .ct__image { height: 150px; border-right: 0; border-bottom: 1px solid var(--lin); }
  .ct__image--vide { height: 64px; }
  .ct__image--vide svg { width: 66px; }
  .ct__corps { padding: 14px 16px 10px; }
  .ct__faits { grid-template-columns: 1fr 1fr; }
  .ct__apports { grid-template-columns: 1fr 1fr; }
}
</style>
