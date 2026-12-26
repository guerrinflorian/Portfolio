<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Comparaison côte à côte : un traiteur par colonne, les faits puis les critères. On note et on annote sur place, rien ne bouge.
import type { BilanTraiteur, CritereTraiteur, ReglagesTraiteurs } from '~/composables/mariage/useTraiteursMariage'
import { APPORTS, FORMATS, FOURNI, MATERIELS, MENU_TYPES, STATUTS_TRAITEUR, prixLisible } from '~/composables/mariage/useTraiteursMariage'
import { IMPORTANCES, dureeRoute, libelleDe, noteLisible } from '~/composables/mariage/useLieuxMariage'
const props = defineProps<{ bilans: BilanTraiteur[]; tous: BilanTraiteur[]; choisis: number[]; criteres: CritereTraiteur[]; reglages: ReglagesTraiteurs }>()
const emit = defineEmits<{ ouvrir: [pId: number]; basculer: [pId: number] }>()
const { noter, constater } = useTraiteursMariage()

const lColonnes = computed(() => props.bilans.map((pB) => ({ id: pB.traiteur.id, nom: pB.traiteur.nom, detail: `${pB.score ?? '…'} sur 100${pB.rang ? `, ${pB.rang === 1 ? '1er' : `${pB.rang}e`}` : ''}` })))
const montres = (pIds: number[]) => props.bilans.filter((pB) => pIds.includes(pB.traiteur.id))
const lAjoutables = computed(() => props.tous.filter((pB) => !props.choisis.includes(pB.traiteur.id)).map((pB) => ({ valeur: pB.traiteur.id, libelle: pB.traiteur.nom })).sort((pA, pB) => pA.libelle.localeCompare(pB.libelle, 'fr')))
const lCle = ref(0)
function ajouter(pId: number | null) { if (pId) emit('basculer', pId); lCle.value++ }

type Fait = { nom: string; valeur: (pB: BilanTraiteur) => string; detail?: (pB: BilanTraiteur) => string }
const lFaits = computed<Fait[]>(() => [
  { nom: 'Prix par personne', valeur: (pB) => prixLisible(pB.traiteur), detail: (pB) => pB.traiteur.detailPrix },
  { nom: `Pour ${props.reglages.convives}, service et table compris`, valeur: (pB) => (pB.cout.total == null ? 'à demander' : euros(pB.cout.total)), detail: (pB) => (pB.cout.estime ? `dont ${euros(pB.cout.estime)} estimés` : pB.cout.devis ? 'devis reçu' : '') },
  { nom: 'Matériel de cuisine', valeur: (pB) => libelleDe(MATERIELS, pB.traiteur.materiel), detail: (pB) => pB.traiteur.materielDetail },
  ...APPORTS.map((pA): Fait => ({ nom: pA.libelle, valeur: (pB) => libelleDe(FOURNI, pB.traiteur[pA.cle]), detail: (pB) => pB.traiteur[`${pA.cle}Detail`] })),
  { nom: 'Menus', valeur: (pB) => libelleDe(MENU_TYPES, pB.traiteur.menuType), detail: (pB) => pB.traiteur.formats.map((pF) => libelleDe(FORMATS, pF)).join(', ') },
  { nom: 'Cuisine', valeur: (pB) => pB.traiteur.cuisine || '—' },
  { nom: 'Avis', valeur: (pB) => (pB.traiteur.avisNote == null ? '—' : `${noteLisible(pB.traiteur.avisNote)} sur 5`), detail: (pB) => (pB.traiteur.avisNombre ? `${pluriel(pB.traiteur.avisNombre, 'avis', 'avis')}, ${pB.traiteur.avisSource}` : '') },
  { nom: 'Du château', valeur: (pB) => dureeRoute(pB.traiteur.dureeMin), detail: (pB) => (pB.traiteur.dejaVenu ? 'déjà venu sur place' : '') },
  { nom: 'De chez nous', valeur: (pB) => dureeRoute(pB.traiteur.dureeMaison) },
  { nom: 'Où en est-on', valeur: (pB) => libelleDe(STATUTS_TRAITEUR, pB.traiteur.statut) },
])
/** Meilleure note d'une ligne, s'il y a de quoi comparer. */
function meilleure(pC: CritereTraiteur): number | null {
  const lV = props.bilans.map((pB) => pB.notes[pC.id]?.valeur).filter((pN): pN is number => pN != null)
  return lV.length > 1 && Math.max(...lV) > Math.min(...lV) ? Math.max(...lV) : null
}
</script>

<template>
  <div class="cmt">
    <div class="cmt__choix">
      <button v-for="lB in bilans.filter((pB) => choisis.includes(pB.traiteur.id))" :key="lB.traiteur.id" type="button" class="cmt__choisi" :title="`Retirer ${lB.traiteur.nom} de la comparaison`" @click="emit('basculer', lB.traiteur.id)">{{ lB.traiteur.nom }}<MIcone nom="croix" :taille="13" /></button>
      <MListe :key="lCle" :model-value="null" :options="lAjoutables" vide="Ajouter un traiteur…" compact aria-label="Ajouter à la comparaison" class="cmt__ajout" @update:model-value="ajouter" />
    </div>
    <p v-if="!choisis.length && bilans.length" class="t-discret cmt__aide">Voici les premiers de la liste. Choisissez les vôtres ici, ou cochez « Comparer » sur les fiches.</p>

    <MComparateur v-if="bilans.length" v-slot="{ visibles }" class="cmt__table" :colonnes="lColonnes" @ouvrir="(pId) => emit('ouvrir', pId)">
      <tbody>
        <tr v-for="lF in lFaits" :key="lF.nom">
          <th scope="row">{{ lF.nom }}</th>
          <td v-for="lB in montres(visibles)" :key="lB.traiteur.id">{{ lF.valeur(lB) }}<small v-if="lF.detail?.(lB)" class="cmt__detail" :title="lF.detail(lB)">{{ lF.detail(lB) }}</small></td>
        </tr>
      </tbody>
      <tbody class="cmt__criteres">
        <tr v-for="lC in criteres" :key="lC.id">
          <th scope="row">{{ lC.nom }}<small>poids {{ lC.poids }}, {{ IMPORTANCES[lC.poids - 1].toLowerCase() }}</small></th>
          <td v-for="lB in montres(visibles)" :key="lB.traiteur.id" :class="{ 'cmt__mieux': meilleure(lC) !== null && lB.notes[lC.id]?.valeur === meilleure(lC) }">
            <NotesDuo :notes="lB.traiteur.notesCriteres[lC.id]" :bilan="lB.notes[lC.id]" @noter="(pN) => noter(lB.traiteur.id, lC.id, pN)" />
            <TexteSurPlace :model-value="lB.traiteur.constats[lC.id] ?? ''" placeholder="Noter un détail…" :titre="lB.traiteur.constats[lC.id] || `${lC.nom}, ${lB.traiteur.nom}`" @valider="(pT) => constater(lB.traiteur.id, lC.id, pT)" />
          </td>
        </tr>
      </tbody>
    </MComparateur>
    <MVide v-else dessin="liste" titre="Rien à comparer" texte="Ajoutez au moins un traiteur ci-dessus." />
  </div>
</template>

<style scoped>
.cmt__choix { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 12px; margin-bottom: 14px; }
.cmt__choisi { display: inline-flex; align-items: center; gap: 8px; min-height: 36px; padding: 0 12px; background: var(--papier-clair); border: 1px solid var(--lin-fonce); border-radius: var(--r); font: inherit; font-size: 14px; color: var(--encre); }
.cmt__choisi:hover { border-color: var(--brique); color: var(--brique); }
.cmt__ajout { width: 210px; }
.cmt__aide { margin-bottom: 14px; font-size: 14px; }
.cmt__criteres tr:first-child > * { border-top: 3px double var(--lin-fonce); }
.cmt__table .cmt__detail { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 5; overflow: hidden; }
.cmt__mieux { background: var(--sauge-pale); }
</style>
