<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Comparaison côte à côte : un lieu par colonne, les faits puis les critères en lignes. Notes et constats se remplissent sur place.
import type { BilanLieu, Critere, ReglagesLieux } from '~/composables/mariage/useLieuxMariage'
import { PRESTATAIRES_LIEU, DISPOS_LIEU, LITS_LIEU, PLANS_B, IMPORTANCES, perimetreCout, libelleDe, dureeRoute, capaciteLisible, salleLisible } from '~/composables/mariage/useLieuxMariage'
const props = defineProps<{ bilans: BilanLieu[]; criteres: Critere[]; reglages: ReglagesLieux }>()
const emit = defineEmits<{ ouvrir: [pId: number] }>()
const { noter, constater } = useLieuxMariage()

// Colonnes montrées : toutes par défaut, on masque celles qu'on veut.
const lMasques = ref<number[]>([])
const lVisibles = computed(() => props.bilans.filter((pB) => !lMasques.value.includes(pB.lieu.id)))
function basculer(pId: number) { lMasques.value = lMasques.value.includes(pId) ? lMasques.value.filter((pX) => pX !== pId) : [...lMasques.value, pId] }

const mFaits: { nom: string; valeur: (pB: BilanLieu) => string; detail?: (pB: BilanLieu) => string }[] = [
  { nom: 'Coût estimé', valeur: (pB) => euros(pB.cout.total), detail: (pB) => perimetreCout(pB.cout) },
  { nom: 'Date', valeur: (pB) => libelleDe(DISPOS_LIEU, pB.lieu.disponibilite) },
  { nom: 'Route', valeur: (pB) => dureeRoute(pB.lieu.dureeMin), detail: (pB) => (pB.lieu.distanceKm != null ? `${Math.round(pB.lieu.distanceKm)} km` : '') },
  { nom: 'Invités', valeur: (pB) => capaciteLisible(pB.lieu) },
  { nom: 'Salle principale', valeur: (pB) => pB.lieu.salleNom || salleLisible(pB.lieu) || 'À demander', detail: (pB) => (pB.lieu.salleNom ? salleLisible(pB.lieu) : '') },
  { nom: 'Cérémonie s’il pleut', valeur: (pB) => libelleDe(PLANS_B, pB.lieu.planB), detail: (pB) => pB.lieu.planBDetail },
  { nom: 'Lits', valeur: (pB) => String(pB.lieu.couchages ?? '—'), detail: (pB) => (pB.lieu.couchages === 0 ? '' : libelleDe(LITS_LIEU, pB.lieu.litsCompris).toLowerCase() + (pB.lieu.prixChambres ? `, ${euros(pB.lieu.prixChambres)}` : '')) },
  { nom: 'Prestataires', valeur: (pB) => libelleDe(PRESTATAIRES_LIEU, pB.lieu.prestataires) },
]
/** Meilleure note d'une ligne (mise en valeur), s'il y a de quoi comparer. */
function meilleure(pC: Critere): number | null {
  const lV = lVisibles.value.map((pB) => pB.notes[pC.id]?.valeur).filter((pN): pN is number => pN != null)
  return lV.length > 1 && Math.max(...lV) > Math.min(...lV) ? Math.max(...lV) : null
}
</script>

<template>
  <div class="cmp">
    <div class="cmp__choix" role="group" aria-label="Lieux comparés">
      <MCase v-for="lB in bilans" :key="lB.lieu.id" :model-value="!lMasques.includes(lB.lieu.id)" @update:model-value="basculer(lB.lieu.id)">{{ lB.lieu.nom }}</MCase>
    </div>

    <div v-if="lVisibles.length" class="cmp__cadre feuillet">
      <table>
        <thead>
          <tr>
            <th class="cmp__coin" />
            <th v-for="lB in lVisibles" :key="lB.lieu.id" scope="col">
              <button type="button" class="cmp__nom" @click="emit('ouvrir', lB.lieu.id)">{{ lB.lieu.nom }}</button>
              <span class="cmp__rang">{{ lB.rang ? `${lB.rang === 1 ? '1er' : `${lB.rang}e`}, ${lB.score} sur 100` : 'pas assez de notes' }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="lF in mFaits" :key="lF.nom">
            <th scope="row">{{ lF.nom }}</th>
            <td v-for="lB in lVisibles" :key="lB.lieu.id">{{ lF.valeur(lB) }}<small v-if="lF.detail?.(lB)" class="cmp__detail" :title="lF.detail(lB)">{{ lF.detail(lB) }}</small></td>
          </tr>
        </tbody>
        <tbody>
          <tr class="cmp__score">
            <th scope="row">Score global<small>notes × poids</small></th>
            <td v-for="lB in lVisibles" :key="lB.lieu.id" :class="{ 'cmp__mieux': lB.rang === 1 }"><template v-if="lB.score != null"><b>{{ lB.score }}</b> sur 100<small v-if="lB.couverture < 0.99">{{ Math.round(lB.couverture * 100) }} % noté</small></template><template v-else>à noter</template></td>
          </tr>
        </tbody>
        <tbody class="cmp__criteres">
          <tr v-for="lC in criteres" :key="lC.id">
            <th scope="row">{{ lC.nom }}<small>poids {{ lC.poids }}, {{ IMPORTANCES[lC.poids - 1].toLowerCase() }}</small></th>
            <td v-for="lB in lVisibles" :key="lB.lieu.id" :class="{ 'cmp__mieux': meilleure(lC) !== null && lB.notes[lC.id]?.valeur === meilleure(lC) }">
              <NotesDuo :notes="lB.lieu.notesCriteres[lC.id]" :bilan="lB.notes[lC.id]" @noter="(pN) => noter(lB.lieu.id, lC.id, pN)" />
              <TexteSurPlace :model-value="lB.lieu.constats[lC.id] ?? ''" placeholder="Noter un détail…" :titre="lB.lieu.constats[lC.id] || `${lC.nom}, ${lB.lieu.nom}`" @valider="(pT) => constater(lB.lieu.id, lC.id, pT)" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <MVide v-else dessin="liste" titre="Rien à comparer" texte="Cochez au moins un lieu ci-dessus." />
  </div>
</template>

<style scoped>
.cmp__choix { display: flex; flex-wrap: wrap; gap: 8px 20px; margin-bottom: 16px; }
.cmp__cadre { overflow: auto; max-height: calc(100dvh - 120px); }
table { border-collapse: separate; border-spacing: 0; min-width: 100%; }
th, td { text-align: left; vertical-align: top; padding: 11px 14px; border-bottom: 1px solid var(--lin); font-weight: 400; }
thead th { position: sticky; top: 0; z-index: 2; background: var(--papier-clair); border-bottom: 1px solid var(--lin-fonce); min-width: 196px; }
tbody th, .cmp__coin { position: sticky; left: 0; z-index: 1; background: var(--papier-clair); border-right: 1px solid var(--lin); min-width: 150px !important; width: 150px; font-weight: 500; font-size: 14.5px; }
.cmp__coin { z-index: 3; }
small { display: block; font-size: 12px; font-weight: 400; color: var(--terre); }
td { font-size: 14.5px; font-variant-numeric: tabular-nums; }
.cmp__nom { display: block; background: none; border: 0; padding: 0; text-align: left; font-family: var(--f-titre); font-weight: 500; font-size: 19px; line-height: 1.15; color: var(--encre); }
.cmp__nom:hover { text-decoration: underline; text-decoration-color: var(--lin-fonce); text-underline-offset: 3px; }
.cmp__rang { font-size: 12.5px; color: var(--terre); }
.cmp__criteres tr:first-child > * { border-top: 3px double var(--lin-fonce); }
.cmp td .cmp__detail { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 4; overflow: hidden; }
.cmp__score b { font-family: var(--f-titre); font-weight: 500; font-size: 28px; line-height: 1; font-variant-numeric: lining-nums; }
.cmp__mieux { background: var(--sauge-pale); }
@media (max-width: 720px) {
  thead th { min-width: 176px; }
  tbody th, .cmp__coin { min-width: 104px !important; width: 104px; padding: 10px 8px; font-size: 13px; overflow-wrap: anywhere; }
}
</style>
