<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Studio, onglet « Enveloppe » : papier de l'enveloppe, doublure, cire du cachet.
import { FP_CIRES, FP_ENVELOPPES, type DoublureEnveloppe, type FairePart } from '~/composables/mariage/useFairePart'

const props = defineProps<{ fp: FairePart }>()
const lCouleurs = computed(() => Object.entries(FP_ENVELOPPES).map(([lV, lE]) => ({ valeur: lV, libelle: lE.libelle, fond: lE.fond })))
const lCires = computed(() => Object.entries(FP_CIRES).map(([lV, lC]) => ({ valeur: lV, libelle: lC.libelle, fond: lC.cire })))
const mDoublures: { valeur: DoublureEnveloppe; libelle: string }[] = [
  { valeur: 'feuillage', libelle: 'Feuillage' }, { valeur: 'rayures', libelle: 'Rayures' },
  { valeur: 'semis', libelle: 'Semis' }, { valeur: 'quadrille', libelle: 'Quadrillé' }, { valeur: 'aucune', libelle: 'Sans' },
]
const lFondEnv = computed(() => FP_ENVELOPPES[props.fp.enveloppe.couleur].fond)
</script>

<template>
  <div class="fpev">
    <FairePartNuancier v-model="fp.enveloppe.couleur" libelle="Papier de l’enveloppe" :options="lCouleurs" />

    <fieldset class="fpev-bloc">
      <legend class="t-capitales">Doublure</legend>
      <div class="fpev-doublures" role="radiogroup" aria-label="Doublure">
        <button
          v-for="lD in mDoublures" :key="lD.valeur" type="button" role="radio" class="fpev-doublure"
          :class="{ 'fpev-doublure--choisie': fp.enveloppe.doublure === lD.valeur }" :aria-checked="fp.enveloppe.doublure === lD.valeur"
          @click="fp.enveloppe.doublure = lD.valeur"
        >
          <svg viewBox="0 0 44 44" class="fpev-doublure__motif" aria-hidden="true">
            <rect width="44" height="44" :fill="lD.valeur === 'aucune' ? lFondEnv : '#f6f0e4'" />
            <g v-if="lD.valeur === 'rayures'" stroke="#6f7f62" stroke-width="1.1"><path v-for="lX in 7" :key="lX" :d="`M${lX * 6 - 2} 0v44`" /></g>
            <g v-else-if="lD.valeur === 'quadrille'" stroke="#8b7a63" stroke-width="0.45"><path v-for="lX in 6" :key="lX" :d="`M${lX * 7} 0v44M0 ${lX * 7}h44`" /></g>
            <g v-else-if="lD.valeur === 'semis'" fill="#6f7f62"><circle v-for="lI in 16" :key="lI" :cx="((lI - 1) % 4) * 11 + ((Math.floor((lI - 1) / 4) % 2) * 5.5) + 3" :cy="Math.floor((lI - 1) / 4) * 11 + 5" r="1.1" /></g>
            <g v-else-if="lD.valeur === 'feuillage'" fill="none" stroke="#6f7f62" stroke-width="0.8" stroke-linecap="round" transform="scale(1.6)">
              <path d="M3 9c2-2 4-3 7-3M5.2 7.6c-.2-1.6.6-2.6 1.8-3-.1 1.4-.7 2.4-1.8 3zM7.6 6.6c.5-1.4 1.6-2 2.9-1.9-.5 1.2-1.4 1.9-2.9 1.9z" />
              <path d="M13 20c2-2 4-3 7-3M15.2 18.6c-.2-1.6.6-2.6 1.8-3-.1 1.4-.7 2.4-1.8 3zM17.6 17.6c.5-1.4 1.6-2 2.9-1.9-.5 1.2-1.4 1.9-2.9 1.9z" />
            </g>
          </svg>
          <span>{{ lD.libelle }}</span>
        </button>
      </div>
    </fieldset>

    <FairePartNuancier v-model="fp.enveloppe.cachet" libelle="Cire du cachet" :options="lCires" rond />
    <MChamp v-model="fp.textes.destinataire" libelle="Écrit sur l’enveloppe" aide="{prenom} sera remplacé par le prénom de l’invité." />
    <p class="fpev-note">L’enveloppe n’existe qu’en ligne : c’est elle que l’invité ouvre en scannant son QR code.</p>
  </div>
</template>

<style scoped>
.fpev { display: flex; flex-direction: column; gap: 26px; }
.fpev-bloc { border: 0; padding: 0; margin: 0; min-width: 0; }
.fpev-bloc legend { padding: 0; margin-bottom: 10px; }
.fpev-doublures { display: flex; flex-wrap: wrap; gap: 6px 4px; }
.fpev-doublure { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 72px; padding: 6px 2px 4px; background: none; border: 0; font-size: 11.5px; color: var(--terre); }
.fpev-doublure__motif { width: 46px; height: 46px; border: 1px solid rgba(51, 37, 27, 0.18); border-radius: var(--r); }
.fpev-doublure--choisie { color: var(--encre); }
.fpev-doublure--choisie .fpev-doublure__motif { outline: 1.5px solid var(--encre); outline-offset: 3px; }
.fpev-note { margin: 0; font-family: var(--f-titre); font-style: italic; font-size: 16px; color: var(--terre); }
</style>
