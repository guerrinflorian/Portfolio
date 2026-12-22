<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Un lieu dans la liste : photo, rang, l'essentiel d'un coup d'œil (coût, route, places, lits) et la note.
import type { BilanLieu, ReglagesLieux, StatutLieu } from '~/composables/mariage/useLieuxMariage'
import { STATUTS_LIEU, DISPOS_LIEU, PRESTATAIRES_LIEU, LITS_LIEU, PLANS_B, perimetreCout, libelleDe, dureeRoute, capaciteLisible, salleLisible } from '~/composables/mariage/useLieuxMariage'
const props = defineProps<{ bilan: BilanLieu; reglages: ReglagesLieux }>()
const emit = defineEmits<{ ouvrir: [pOnglet?: string]; statut: [pS: StatutLieu]; coeur: [] }>()
const lL = computed(() => props.bilan.lieu)
const lTropPetit = computed(() => lL.value.capaciteMax != null && lL.value.capaciteMax < props.reglages.convives)
const lTropGrand = computed(() => lL.value.capaciteMin != null && lL.value.capaciteMin > props.reglages.convives)
const lTropLoin = computed(() => lL.value.dureeMin != null && lL.value.dureeMin > props.reglages.dureeMax)
const lSallePetite = computed(() => lL.value.salleAssis != null && lL.value.salleAssis < props.reglages.convives)
const lContredits = computed(() => lL.value.verifications.filter((pV) => pV.etat === 'contredit').length)
const lPointsFaits = computed(() => lL.value.points.filter((pP) => pP.etat === 'oui').length)
</script>

<template>
  <article class="cl feuillet" :class="{ 'cl--ecarte': lL.statut === 'ecarte' }">
    <button type="button" class="cl__image" :class="{ 'cl__image--vide': !lL.photos.length }" :aria-label="`Ouvrir ${lL.nom}`" @click="emit('ouvrir')">
      <img v-if="lL.photos.length" :src="lL.photos[0].url" alt="" loading="lazy">
      <svg v-else viewBox="0 0 120 90" aria-hidden="true">
        <path d="M14 76h92M24 76V40h16v36M80 76V40h16v36M40 76V46h40v30M20 40l12-18 12 18zM76 40l12-18 12 18zM40 46l20-12 20 12M55 76V62a5 5 0 0 1 10 0v14M32 22v-6M88 22v-6" />
        <path d="M30 50h4v7h-4zM86 50h4v7h-4zM47 53h4v6h-4zM69 53h4v6h-4z" />
      </svg>
      <span v-if="bilan.rang" class="cl__rang">{{ bilan.rang }}<sup>{{ bilan.rang === 1 ? 'er' : 'e' }}</sup></span>
    </button>

    <div class="cl__corps">
      <header class="cl__tete">
        <div class="pousse">
          <button type="button" class="cl__nom" @click="emit('ouvrir')">{{ lL.nom }}</button>
          <p class="cl__commune">{{ lL.commune || 'commune à préciser' }}</p>
        </div>
        <button type="button" class="cl__coeur" :class="{ 'cl__coeur--oui': lL.coupDeCoeur }" :title="lL.coupDeCoeur ? 'Retirer le coup de cœur' : 'Coup de cœur'" :aria-pressed="lL.coupDeCoeur" @click="emit('coeur')"><MIcone nom="coeur" :taille="20" /></button>
      </header>

      <div class="cl__etat">
        <MChoixDiscret :model-value="lL.statut" :options="STATUTS_LIEU" titre="Où en est-on" @update:model-value="(pV) => emit('statut', pV)"><StatutLieu :statut="lL.statut" /></MChoixDiscret>
        <span v-if="lL.dateVisite && lL.statut === 'visite_prevue'" class="cl__visite">{{ dateBreve(lL.dateVisite) }}{{ lL.heureVisite ? ` à ${lL.heureVisite}` : '' }}</span>
        <span class="cl__dispo" :class="`cl__dispo--${lL.disponibilite}`">Date : {{ libelleDe(DISPOS_LIEU, lL.disponibilite).toLowerCase() }}</span>
      </div>

      <dl class="cl__faits">
        <div><dt>Coût à {{ reglages.convives }}</dt><dd>{{ euros(bilan.cout.total) }}<small v-if="bilan.cout.total != null">{{ perimetreCout(bilan.cout) }}</small></dd></div>
        <div><dt>Route</dt><dd :class="{ alerte: lTropLoin }">{{ dureeRoute(lL.dureeMin) }}<small v-if="lL.distanceKm != null">{{ Math.round(lL.distanceKm) }} km</small></dd></div>
        <div><dt>Invités</dt><dd :class="{ alerte: lTropPetit || lTropGrand }">{{ capaciteLisible(lL) }}<small v-if="lTropPetit">trop petit</small><small v-else-if="lTropGrand">minimum trop haut</small></dd></div>
        <div><dt>Lits</dt><dd>{{ lL.couchages ?? '—' }}<small v-if="lL.couchages !== 0">{{ libelleDe(LITS_LIEU, lL.litsCompris).toLowerCase() }}</small></dd></div>
        <div><dt>Prestataires</dt><dd class="cl__texte">{{ libelleDe(PRESTATAIRES_LIEU, lL.prestataires) }}</dd></div>
        <div class="cl__large"><dt>Salle principale</dt><dd class="cl__texte" :class="{ alerte: lSallePetite }">{{ lL.salleNom || salleLisible(lL) || 'à demander' }}<small v-if="lL.salleNom && salleLisible(lL)">{{ salleLisible(lL) }}</small></dd></div>
        <div class="cl__large"><dt>Cérémonie s’il pleut</dt><dd class="cl__texte" :class="{ alerte: lL.planB === 'non' }">{{ libelleDe(PLANS_B, lL.planB) }}</dd></div>
      </dl>

      <footer class="cl__pied">
        <button v-if="lContredits" type="button" class="cl__lien cl__lien--alerte" @click="emit('ouvrir', 'verifie')"><MIcone nom="alerte" :taille="14" />{{ pluriel(lContredits, 'info corrigée', 'infos corrigées') }}</button>
        <button v-if="lL.points.length" type="button" class="cl__lien" @click="emit('ouvrir', 'visite')"><MIcone nom="taches" :taille="14" />{{ lPointsFaits }} sur {{ lL.points.length }} points vus</button>
        <span class="pousse" />
        <button type="button" class="cl__note" @click="emit('ouvrir', 'notes')">
          <template v-if="bilan.score != null"><span v-if="bilan.couverture < 0.99" class="cl__provisoire">{{ Math.round(bilan.couverture * 100) }} % noté</span><b>{{ bilan.score }}</b><span>sur 100</span></template>
          <span v-else class="cl__a-noter">À noter</span>
        </button>
      </footer>
    </div>
  </article>
</template>

<style scoped>
.cl { display: grid; grid-template-columns: 210px minmax(0, 1fr); overflow: hidden; }
.cl--ecarte { opacity: 0.62; }
.cl__image { position: relative; padding: 0; border: 0; border-right: 1px solid var(--lin); background: var(--papier-fonce); min-height: 190px; display: grid; place-items: center; overflow: hidden; }
.cl__image img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.cl__image svg { width: 120px; fill: none; stroke: var(--sable); stroke-width: 1.1; stroke-linejoin: round; stroke-linecap: round; }
.cl__rang { position: absolute; left: 0; top: 14px; padding: 3px 12px 4px 14px; background: var(--papier-clair); border: 1px solid var(--lin-fonce); border-left: 0; font-family: var(--f-titre); font-size: 22px; line-height: 1.1; color: var(--encre); font-variant-numeric: lining-nums; }
.cl__rang sup { font-size: 12px; }
.cl__corps { display: flex; flex-direction: column; gap: 12px; padding: 16px 20px 12px; min-width: 0; }
.cl__tete { display: flex; align-items: flex-start; gap: 10px; }
.cl__nom { background: none; border: 0; padding: 0; text-align: left; font-family: var(--f-titre); font-weight: 500; font-size: 25px; line-height: 1.12; color: var(--encre); }
.cl__nom:hover { text-decoration: underline; text-decoration-thickness: 1px; text-decoration-color: var(--lin-fonce); text-underline-offset: 4px; }
.cl__commune { font-family: var(--f-titre); font-style: italic; font-size: 16px; color: var(--terre); }
.cl__coeur { width: 40px; height: 40px; margin: -6px -8px 0 0; display: grid; place-items: center; background: none; border: 0; color: var(--sable); }
.cl__coeur:hover { color: var(--brique); }
.cl__coeur--oui { color: var(--brique); }
.cl__coeur--oui :deep(path) { fill: color-mix(in srgb, var(--brique) 45%, transparent); }
.cl__etat { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 16px; font-size: 13.5px; color: var(--terre); }
.cl__visite { color: var(--encre); font-weight: 500; }
.cl__dispo--disponible { color: var(--sauge-fonce); }
.cl__dispo--indisponible { color: var(--brique); }
.cl__faits { display: grid; grid-template-columns: 1.35fr 0.8fr 1.1fr 0.9fr 1.1fr; gap: 10px 16px; margin: 0; padding: 12px 0; border-top: 1px dashed var(--lin); border-bottom: 1px dashed var(--lin); }
.cl__large { grid-column: span 2; }
.cl__large + .cl__large { grid-column: span 3; }
.cl__faits dt { font-size: 11.5px; color: var(--terre); }
.cl__faits dd { margin: 0; font-size: 16px; font-variant-numeric: tabular-nums; }
.cl__faits dd small { display: block; font-size: 12px; color: var(--terre); }
.cl__faits .cl__texte { font-size: 14.5px; line-height: 1.35; }
.cl__faits .alerte, .cl__faits .alerte small { color: var(--brique); }
.cl__pied { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 16px; min-height: 36px; }
.cl__lien { display: inline-flex; align-items: center; gap: 6px; padding: 6px 0; background: none; border: 0; font: inherit; font-size: 13px; color: var(--terre); }
.cl__lien:hover { color: var(--encre); text-decoration: underline; text-underline-offset: 3px; }
.cl__lien--alerte { color: var(--brique); }
.cl__note { display: inline-flex; align-items: baseline; gap: 6px; padding: 2px 0; background: none; border: 0; font: inherit; font-size: 13px; color: var(--terre); }
.cl__note b { font-family: var(--f-titre); font-weight: 500; font-size: 30px; line-height: 1; color: var(--encre); font-variant-numeric: lining-nums; }
.cl__provisoire { margin-right: 6px; font-size: 12px; }
.cl__a-noter { font-family: var(--f-titre); font-style: italic; font-size: 17px; color: var(--brun); text-decoration: underline; text-decoration-color: var(--lin-fonce); text-underline-offset: 3px; }
@media (max-width: 900px) {
  .cl { grid-template-columns: 1fr; }
  .cl__image { min-height: 0; height: 150px; border-right: 0; border-bottom: 1px solid var(--lin); }
  .cl__image--vide { height: 76px; }
  .cl__image--vide svg { width: 74px; }
  .cl__corps { padding: 14px 16px 10px; }
  .cl__faits { grid-template-columns: 1fr 1fr; }
  .cl__large, .cl__large + .cl__large { grid-column: 1 / -1; }
}
</style>
