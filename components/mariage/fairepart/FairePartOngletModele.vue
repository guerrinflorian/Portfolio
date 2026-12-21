<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Studio, onglet « Modèle » : mise en page (vignettes rendues en vrai), police des prénoms,
// papier, encre, éléments affichés. Le modèle `fp` est un objet réactif partagé, modifié sur place.
import { FP_ENCRES, FP_MODELES, FP_PAPIERS, FP_POLICES, type FairePart, type MariagePourFairePart } from '~/composables/mariage/useFairePart'

const props = defineProps<{ fp: FairePart; mariage: MariagePourFairePart }>()

const lPapiers = computed(() => Object.entries(FP_PAPIERS).map(([lV, lP]) => ({ valeur: lV, libelle: lP.libelle, fond: lP.fond })))
const lEncres = computed(() => Object.entries(FP_ENCRES).map(([lV, lE]) => ({ valeur: lV, libelle: lE.libelle, fond: FP_PAPIERS[props.fp.papier].fond, trait: lE.texte })))
// Vignette : le modèle actuel, avec seulement la mise en page changée.
const variante = (pModele: FairePart['modele']): FairePart => ({ ...props.fp, modele: pModele })
const lDateEnLettresUtile = computed(() => props.fp.modele === 'classique' || props.fp.modele === 'gravure')
</script>

<template>
  <div class="fpo">
    <fieldset class="fpo-bloc">
      <legend class="t-capitales">Mise en page</legend>
      <div class="fpo-modeles" role="radiogroup" aria-label="Mise en page">
        <button
          v-for="lM in FP_MODELES" :key="lM.valeur" type="button" role="radio" class="fpo-modele"
          :class="{ 'fpo-modele--choisi': fp.modele === lM.valeur }" :aria-checked="fp.modele === lM.valeur"
          @click="fp.modele = lM.valeur"
        >
          <span class="fpo-modele__vignette" aria-hidden="true"><FairePartCarte :fp="variante(lM.valeur)" :mariage="mariage" /></span>
          <span class="fpo-modele__nom">{{ lM.libelle }}</span>
          <span class="fpo-modele__desc">{{ lM.description }}</span>
        </button>
      </div>
    </fieldset>

    <fieldset class="fpo-bloc">
      <legend class="t-capitales">Écriture des prénoms</legend>
      <div class="fpo-polices" role="radiogroup" aria-label="Écriture des prénoms">
        <button
          v-for="lP in FP_POLICES" :key="lP.valeur" type="button" role="radio" class="fpo-police"
          :class="[`fpo-police--${lP.valeur}`, { 'fpo-police--choisie': fp.police === lP.valeur }]" :aria-checked="fp.police === lP.valeur"
          @click="fp.police = lP.valeur"
        >
          <span class="fpo-police__exemple">{{ mariage.maries?.prenom2 || 'Lisa' }}</span>
          <span class="fpo-police__nom">{{ lP.libelle }}</span>
        </button>
      </div>
    </fieldset>

    <FairePartNuancier v-model="fp.papier" libelle="Papier" :options="lPapiers" />
    <FairePartNuancier v-model="fp.encre" libelle="Encre" :options="lEncres" />

    <fieldset class="fpo-bloc">
      <legend class="t-capitales">Sur la carte</legend>
      <div class="fpo-interrupteurs">
        <MInterrupteur v-if="fp.modele === 'classique'" v-model="fp.afficher.monogramme" libelle="Monogramme couronné" />
        <MInterrupteur v-model="fp.afficher.nomsDeFamille" libelle="Noms de famille sous les prénoms" />
        <MInterrupteur v-if="lDateEnLettresUtile" v-model="fp.afficher.dateEnLettres" libelle="Date et heure en toutes lettres" />
        <MInterrupteur v-model="fp.afficher.heure" libelle="Heure de la cérémonie" />
        <MInterrupteur v-model="fp.afficher.lieu" libelle="Lieu de la cérémonie au recto" />
        <MInterrupteur v-model="fp.afficher.programme" libelle="Programme au verso" />
        <MInterrupteur v-model="fp.afficher.message" libelle="Message personnel" />
        <MInterrupteur v-model="fp.afficher.mentionReponse" libelle="Mention « Réponse souhaitée avant… »" />
      </div>
    </fieldset>
  </div>
</template>

<style scoped>
.fpo { display: flex; flex-direction: column; gap: 28px; }
.fpo-bloc { border: 0; padding: 0; margin: 0; min-width: 0; }
.fpo-bloc legend { padding: 0; margin-bottom: 10px; }
.fpo-modeles { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.fpo-modele { display: flex; flex-direction: column; align-items: stretch; gap: 3px; padding: 8px 8px 10px; text-align: left; background: none; border: 1px solid transparent; border-radius: var(--r); color: var(--encre); transition: border-color var(--transition), background var(--transition); }
.fpo-modele:hover { background: var(--papier-clair); border-color: var(--lin); }
.fpo-modele--choisi { background: var(--papier-clair); border-color: var(--encre); }
.fpo-modele__vignette { display: block; pointer-events: none; margin-bottom: 6px; box-shadow: 0 1px 0 rgba(90, 63, 46, 0.08), 0 10px 16px -12px rgba(51, 37, 27, 0.5); }
.fpo-modele__nom { font-family: var(--f-titre); font-size: 18px; font-weight: 500; line-height: 1.1; }
.fpo-modele__desc { font-size: 12px; color: var(--terre); line-height: 1.35; }

.fpo-polices { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.fpo-police { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; height: 82px; padding: 8px 4px; background: var(--papier-clair); border: 1px solid var(--lin); border-radius: var(--r); color: var(--encre); }
.fpo-police:hover { border-color: var(--lin-fonce); }
.fpo-police--choisie { border-color: var(--encre); box-shadow: inset 0 0 0 1px var(--encre); }
.fpo-police__exemple { line-height: 1; white-space: nowrap; }
.fpo-police--script .fpo-police__exemple { font-family: 'Pinyon Script', var(--f-titre); font-size: 30px; }
.fpo-police--romaine .fpo-police__exemple { font-family: var(--f-titre); font-style: italic; font-size: 30px; }
.fpo-police--capitales .fpo-police__exemple { font-family: var(--f-titre); font-weight: 500; font-size: 18px; letter-spacing: 0.18em; text-transform: uppercase; margin-bottom: 4px; }
.fpo-police__nom { font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--terre); }
.fpo-interrupteurs { display: flex; flex-direction: column; gap: 13px; }
</style>
