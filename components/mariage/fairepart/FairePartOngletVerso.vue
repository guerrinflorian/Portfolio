<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Studio, onglet « Verso » : mise en page du verso, ce qu'il montre, et style du QR code de l'invité.
import type { FairePart } from '~/composables/mariage/useFairePart'

defineProps<{ fp: FairePart }>()
const mMises: { valeur: FairePart['verso']['mise']; libelle: string; aide: string; schema: string }[] = [
  { valeur: 'programme', libelle: 'Programme', aide: 'Les étapes de la journée, puis le message.', schema: 'M10 6H20M6 12H24M6 16H24M6 20H24M8 26H22M6 33H12V39H6ZM14 35H24' },
  { valeur: 'colonnes', libelle: 'Deux colonnes', aide: 'Programme à gauche, message et infos à droite.', schema: 'M10 6H20M4 12H13M4 16H13M4 20H13M17 12H26M17 16H26M17 20H24M15 11V22M6 33H12V39H6ZM14 35H24' },
  { valeur: 'epure', libelle: 'Épuré', aide: 'Grand monogramme, date, et le QR code.', schema: 'M15 15m-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0M9 27H21M6 33H12V39H6ZM14 35H24' },
  { valeur: 'citation', libelle: 'Citation', aide: 'Une citation en majesté, le programme en bref.', schema: 'M7 8H23M5 12H25M8 16H22M8 22H22M8 25H22M6 33H12V39H6ZM14 35H24' },
]
</script>

<template>
  <div class="fpve">
    <fieldset class="fpve-bloc">
      <legend class="t-capitales">Mise en page du verso</legend>
      <div class="fpve-mises" role="radiogroup" aria-label="Mise en page du verso">
        <button v-for="lM in mMises" :key="lM.valeur" type="button" role="radio" class="fpve-mise" :class="{ 'fpve-mise--choisie': fp.verso.mise === lM.valeur }" :aria-checked="fp.verso.mise === lM.valeur" @click="fp.verso.mise = lM.valeur">
          <svg viewBox="0 0 30 42" aria-hidden="true"><rect x="0.5" y="0.5" width="29" height="41" fill="var(--papier-clair)" stroke="var(--lin-fonce)" /><path :d="lM.schema" fill="none" stroke="var(--brun)" stroke-width="0.9" /></svg>
          <span class="fpve-mise__texte"><b>{{ lM.libelle }}</b><span>{{ lM.aide }}</span></span>
        </button>
      </div>
    </fieldset>

    <fieldset class="fpve-bloc">
      <legend class="t-capitales">Au verso</legend>
      <MInterrupteur v-model="fp.afficher.programme" libelle="Le programme de la journée" />
      <MInterrupteur v-model="fp.afficher.message" libelle="Le message personnel" />
      <MInterrupteur v-model="fp.afficher.dressCode" libelle="La tenue (si renseignée)" />
      <MInterrupteur v-model="fp.afficher.hashtag" libelle="Le mot-dièse (si renseigné)" />
      <MInterrupteur v-model="fp.afficher.mentionReponse" libelle="La mention « Réponse souhaitée avant… »" />
      <p class="fpve-note">Les textes se règlent dans l’onglet Textes ; le programme aussi.</p>
    </fieldset>

    <fieldset class="fpve-bloc">
      <legend class="t-capitales">QR code de l’invité</legend>
      <MSegment v-model="fp.verso.qrCadre" :options="[{ valeur: 'aucun', libelle: 'Sans cadre' }, { valeur: 'filet', libelle: 'Filet' }, { valeur: 'coins', libelle: 'Coins' }, { valeur: 'cercle', libelle: 'Cercle' }]" />
      <MSegment v-model="fp.verso.qrCouleur" :options="[{ valeur: 'encre', libelle: 'À l’encre' }, { valeur: 'accent', libelle: 'Couleur d’accent' }]" />
      <MInterrupteur v-model="fp.verso.qrCentre" libelle="Monogramme au centre du code" />
      <p class="fpve-note">Avec le monogramme, le code passe en correction d’erreur maximale : il reste lisible par tous les téléphones.</p>
    </fieldset>
  </div>
</template>

<style scoped>
.fpve { display: flex; flex-direction: column; gap: 28px; }
.fpve-bloc { border: 0; padding: 0; margin: 0; min-width: 0; display: flex; flex-direction: column; gap: 12px; }
.fpve-bloc legend { padding: 0; margin-bottom: 10px; }
.fpve-mises { display: flex; flex-direction: column; gap: 6px; }
.fpve-mise { display: flex; align-items: center; gap: 14px; padding: 8px 12px; text-align: left; background: var(--papier-clair); border: 1px solid var(--lin); border-radius: var(--r); color: var(--encre); }
.fpve-mise svg { width: 30px; height: 42px; flex-shrink: 0; }
.fpve-mise--choisie { border-color: var(--encre); box-shadow: inset 0 0 0 1px var(--encre); }
.fpve-mise__texte { display: flex; flex-direction: column; font-size: 12.5px; color: var(--terre); }
.fpve-mise__texte b { font-weight: 500; font-size: 14.5px; color: var(--encre); }
.fpve-note { margin: 0; font-size: 12.5px; color: var(--terre); }
</style>
