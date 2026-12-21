<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Studio, onglet « Mise en page » : format de la carte et modèle (vignettes rendues avec vos couleurs
// et vos polices, filtres par famille, recherche). Choisir un modèle applique sa recette
// (cadre, ornements, monogramme, écriture de la date) sans toucher aux couleurs ni aux textes.
import { appliquerModele, type FairePart, type MariagePourFairePart } from '~/composables/mariage/useFairePart'
import { FP_FORMATS, FP_MODELES, type FormatCarte, type ModeleCarte } from '~/composables/mariage/useFairePartStyle'

const props = defineProps<{ fp: FairePart; mariage: MariagePourFairePart }>()

const mFamilles: { valeur: string; libelle: string; modeles: ModeleCarte[] }[] = [
  { valeur: 'tous', libelle: 'Tous', modeles: [] },
  { valeur: 'classiques', libelle: 'Classiques', modeles: ['classique', 'gravure', 'blason', 'arche', 'artdeco'] },
  { valeur: 'botaniques', libelle: 'Botaniques', modeles: ['botanique', 'aquarelle', 'provence', 'champetre', 'lorraine', 'mediterranee', 'boheme'] },
  { valeur: 'modernes', libelle: 'Modernes', modeles: ['minimal', 'typographique', 'editorial', 'artdeco', 'arche'] },
  { valeur: 'fantaisie', libelle: 'Fantaisie', modeles: ['retro', 'polaroid', 'boheme', 'typographique'] },
]
const lFamille = ref('tous')
const lRecherche = ref('')
const lModeles = computed(() => {
  const lF = mFamilles.find((pF) => pF.valeur === lFamille.value)
  const lQ = normaliser(lRecherche.value)
  return FP_MODELES.filter((pM) => (lFamille.value === 'tous' || lF?.modeles.includes(pM.id)) && (!lQ || normaliser(`${pM.nom} ${pM.description}`).includes(lQ)))
})
const variante = (pId: ModeleCarte) => appliquerModele(props.fp, pId)
function choisir(pId: ModeleCarte) { Object.assign(props.fp, appliquerModele(props.fp, pId)) }
const lFormats = Object.entries(FP_FORMATS) as [FormatCarte, (typeof FP_FORMATS)[FormatCarte]][]
</script>

<template>
  <div class="fpo">
    <fieldset class="fpo-bloc">
      <legend class="t-capitales">Format</legend>
      <div class="fpo-formats" role="radiogroup" aria-label="Format">
        <button
          v-for="[lId, lF] in lFormats" :key="lId" type="button" role="radio" class="fpo-format"
          :class="{ 'fpo-format--choisi': fp.format === lId }" :aria-checked="fp.format === lId" @click="fp.format = lId"
        >
          <span class="fpo-format__boite"><i :style="{ width: `${(lF.l / Math.max(lF.l, lF.h)) * 30}px`, height: `${(lF.h / Math.max(lF.l, lF.h)) * 30}px` }" /></span>
          <span class="fpo-format__nom">{{ lF.libelle }}</span>
          <span class="fpo-format__detail">{{ lF.detail }}</span>
        </button>
      </div>
    </fieldset>

    <fieldset class="fpo-bloc">
      <legend class="t-capitales">Mise en page <span class="fpo-compte">{{ FP_MODELES.length }} modèles</span></legend>
      <div class="fpo-filtres">
        <div class="fpo-puces" role="tablist">
          <button v-for="lF in mFamilles" :key="lF.valeur" type="button" class="fpo-puce" :class="{ 'fpo-puce--active': lFamille === lF.valeur }" @click="lFamille = lF.valeur">{{ lF.libelle }}</button>
        </div>
        <MChamp v-model="lRecherche" compact placeholder="Chercher : arche, lavande, carte postale…"><template #avant><MIcone nom="recherche" :taille="15" /></template></MChamp>
      </div>
      <div class="fpo-modeles" role="radiogroup" aria-label="Mise en page">
        <button
          v-for="lM in lModeles" :key="lM.id" type="button" role="radio" class="fpo-modele"
          :class="{ 'fpo-modele--choisi': fp.modele === lM.id }" :aria-checked="fp.modele === lM.id" @click="choisir(lM.id)"
        >
          <span class="fpo-modele__vignette" aria-hidden="true"><FairePartCarte :fp="variante(lM.id)" :mariage="mariage" /></span>
          <span class="fpo-modele__nom">{{ lM.nom }}</span>
          <span class="fpo-modele__desc">{{ lM.description }}</span>
        </button>
        <p v-if="!lModeles.length" class="fpo-vide t-italique">Aucun modèle ne correspond.</p>
      </div>
    </fieldset>
  </div>
</template>

<style scoped>
.fpo { display: flex; flex-direction: column; gap: 28px; }
.fpo-bloc { border: 0; padding: 0; margin: 0; min-width: 0; }
.fpo-bloc legend { padding: 0; margin-bottom: 10px; display: flex; gap: 8px; align-items: baseline; }
.fpo-compte { font-size: 11px; letter-spacing: 0.04em; text-transform: none; color: var(--sable); font-weight: 400; }
.fpo-formats { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
.fpo-format { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 8px 2px; background: none; border: 1px solid transparent; border-radius: var(--r); color: var(--terre); }
.fpo-format:hover { border-color: var(--lin); background: var(--papier-clair); }
.fpo-format--choisi { border-color: var(--encre); background: var(--papier-clair); color: var(--encre); }
.fpo-format__boite { width: 34px; height: 34px; display: grid; place-items: center; }
.fpo-format__boite i { display: block; border: 1px solid currentColor; background: var(--papier-clair); box-shadow: 1px 1px 0 var(--lin-fonce); }
.fpo-format__nom { font-size: 12.5px; font-weight: 500; }
.fpo-format__detail { font-size: 10px; color: var(--sable); text-align: center; line-height: 1.2; }
.fpo-filtres { display: flex; flex-direction: column; gap: 8px; margin-bottom: 14px; }
.fpo-puces { display: flex; flex-wrap: wrap; gap: 4px 14px; }
.fpo-puce { background: none; border: 0; border-bottom: 1.5px solid transparent; padding: 4px 0; font-size: 11.5px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--terre); font-weight: 500; }
.fpo-puce--active { color: var(--encre); border-bottom-color: var(--brun); }
.fpo-modeles { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.fpo-modele { display: flex; flex-direction: column; align-items: stretch; gap: 3px; padding: 8px 8px 10px; text-align: left; background: none; border: 1px solid transparent; border-radius: var(--r); color: var(--encre); transition: border-color var(--transition), background var(--transition); }
.fpo-modele:hover { background: var(--papier-clair); border-color: var(--lin); }
.fpo-modele--choisi { background: var(--papier-clair); border-color: var(--encre); }
.fpo-modele__vignette { display: block; pointer-events: none; margin-bottom: 6px; box-shadow: 0 1px 0 rgba(90, 63, 46, 0.08), 0 10px 16px -12px rgba(51, 37, 27, 0.5); }
.fpo-modele__nom { font-family: var(--f-titre); font-size: 18px; font-weight: 500; line-height: 1.1; }
.fpo-modele__desc { font-size: 12px; color: var(--terre); line-height: 1.35; }
.fpo-vide { grid-column: 1 / -1; color: var(--terre); }
@media (max-width: 720px) { .fpo-formats { grid-template-columns: repeat(3, 1fr); } }
</style>
