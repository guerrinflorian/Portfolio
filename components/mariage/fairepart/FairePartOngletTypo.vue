<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Studio, onglet « Typographie » : accords de polices (échantillons rendus dans chaque police),
// écriture des prénoms, tailles relatives, interlignage, approche des capitales, alignement,
// et écriture de la date.
import type { FairePart, MariagePourFairePart } from '~/composables/mariage/useFairePart'
import { FP_ACCORDS } from '~/composables/mariage/useFairePartStyle'

const props = defineProps<{ fp: FairePart; mariage: MariagePourFairePart }>()
// Les échantillons ont besoin de toutes les polices : on les charge à l'ouverture de l'onglet.
onMounted(() => chargerPolices(FP_ACCORDS.flatMap((pA) => [pA.texte, pA.capitales, pA.script])))
const lP1 = computed(() => props.fp.textes.prenom1 || props.mariage.maries?.prenom1 || 'Florian')
const lP2 = computed(() => props.fp.textes.prenom2 || props.mariage.maries?.prenom2 || 'Lisa')

const mReglages: { cle: 'echelleNoms' | 'echelleTexte' | 'interlignage' | 'approche'; libelle: string; min: number; max: number }[] = [
  { cle: 'echelleNoms', libelle: 'Taille des prénoms', min: 0.6, max: 1.5 },
  { cle: 'echelleTexte', libelle: 'Taille du texte', min: 0.8, max: 1.25 },
  { cle: 'interlignage', libelle: 'Interlignage', min: 0.85, max: 1.35 },
  { cle: 'approche', libelle: 'Espacement des capitales', min: 0.5, max: 2 },
]
const mDates: { valeur: FairePart['date']; libelle: string; exemple: string }[] = [
  { valeur: 'lettres', libelle: 'En toutes lettres', exemple: 'vingt-cinq septembre' },
  { valeur: 'registre', libelle: 'Registre', exemple: 'samedi | 25 | 15 h' },
  { valeur: 'romains', libelle: 'Chiffres romains', exemple: 'XXV · IX · MMXXVII' },
  { valeur: 'chiffres', libelle: 'Grands chiffres', exemple: '25.09.2027' },
  { valeur: 'ligne', libelle: 'Sur une ligne', exemple: 'Samedi 25 septembre 2027' },
]
const lAlignable = computed(() => ['classique', 'botanique', 'gravure', 'artdeco', 'aquarelle', 'boheme', 'mediterranee', 'lorraine', 'provence', 'champetre', 'blason'].includes(props.fp.modele))
</script>

<template>
  <div class="fpty">
    <fieldset class="fpty-bloc">
      <legend class="t-capitales">Accords de polices</legend>
      <div class="fpty-accords" role="radiogroup" aria-label="Accords de polices">
        <button
          v-for="lA in FP_ACCORDS" :key="lA.id" type="button" role="radio" class="fpty-accord"
          :class="{ 'fpty-accord--choisi': fp.typo.accord === lA.id }" :aria-checked="fp.typo.accord === lA.id" @click="fp.typo.accord = lA.id"
        >
          <span class="fpty-accord__script" :style="{ fontFamily: `'${lA.script}', cursive` }">{{ lP1 }} <i :style="{ fontFamily: `'${lA.texte}', serif` }">&amp;</i> {{ lP2 }}</span>
          <span class="fpty-accord__caps" :style="{ fontFamily: `'${lA.capitales}', serif` }">Samedi 25 septembre</span>
          <span class="fpty-accord__texte" :style="{ fontFamily: `'${lA.texte}', serif` }">vous invitent à célébrer leur mariage</span>
          <span class="fpty-accord__nom"><b>{{ lA.nom }}</b> · {{ lA.esprit }}</span>
        </button>
      </div>
    </fieldset>

    <fieldset class="fpty-bloc">
      <legend class="t-capitales">Les prénoms s’écrivent</legend>
      <MSegment v-model="fp.typo.noms" :options="[{ valeur: 'script', libelle: 'À la plume' }, { valeur: 'romaine', libelle: 'En italique' }, { valeur: 'capitales', libelle: 'En capitales' }]" />
    </fieldset>

    <fieldset class="fpty-bloc">
      <legend class="t-capitales">Proportions</legend>
      <div class="fpty-reglages">
        <label v-for="lR in mReglages" :key="lR.cle" class="fpty-reglage">
          <span class="fpty-reglage__nom">{{ lR.libelle }}</span>
          <input type="range" :min="lR.min" :max="lR.max" step="0.01" :value="fp.typo[lR.cle]" @input="fp.typo[lR.cle] = Number(($event.target as HTMLInputElement).value)">
          <span class="fpty-reglage__val">{{ Math.round(fp.typo[lR.cle] * 100) }} %</span>
          <button v-if="fp.typo[lR.cle] !== 1" type="button" class="fpty-reglage__zero" title="Revenir à 100 %" @click="fp.typo[lR.cle] = 1"><MIcone nom="annuler" :taille="13" /></button>
        </label>
      </div>
      <div v-if="lAlignable" class="fpty-aligne">
        <span class="fpty-reglage__nom">Alignement</span>
        <MSegment v-model="fp.typo.alignement" :options="[{ valeur: 'gauche', libelle: 'À gauche' }, { valeur: 'centre', libelle: 'Centré' }, { valeur: 'droite', libelle: 'À droite' }]" />
      </div>
    </fieldset>

    <fieldset class="fpty-bloc">
      <legend class="t-capitales">Écriture de la date</legend>
      <div class="fpty-dates" role="radiogroup" aria-label="Écriture de la date">
        <button v-for="lD in mDates" :key="lD.valeur" type="button" role="radio" class="fpty-date" :class="{ 'fpty-date--choisie': fp.date === lD.valeur }" :aria-checked="fp.date === lD.valeur" @click="fp.date = lD.valeur">
          <span class="fpty-date__nom">{{ lD.libelle }}</span><span class="fpty-date__ex">{{ lD.exemple }}</span>
        </button>
      </div>
    </fieldset>
  </div>
</template>

<style scoped>
.fpty { display: flex; flex-direction: column; gap: 28px; }
.fpty-bloc { border: 0; padding: 0; margin: 0; min-width: 0; }
.fpty-bloc legend { padding: 0; margin-bottom: 10px; }
.fpty-accords { display: flex; flex-direction: column; gap: 6px; }
.fpty-accord { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 10px 14px; text-align: left; background: var(--papier-clair); border: 1px solid var(--lin); border-radius: var(--r); color: var(--encre); }
.fpty-accord:hover { border-color: var(--lin-fonce); }
.fpty-accord--choisi { border-color: var(--encre); box-shadow: inset 0 0 0 1px var(--encre); }
.fpty-accord__script { font-size: 27px; line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.fpty-accord__script i { font-style: italic; font-size: 0.7em; color: var(--sauge-fonce); }
.fpty-accord__caps { font-size: 12px; letter-spacing: 0.24em; text-transform: uppercase; }
.fpty-accord__texte { font-style: italic; font-size: 15px; color: var(--terre); }
.fpty-accord__nom { margin-top: 4px; font-size: 11.5px; color: var(--sable); }
.fpty-accord__nom b { color: var(--terre); font-weight: 500; }
.fpty-reglages { display: flex; flex-direction: column; gap: 10px; }
.fpty-reglage { display: grid; grid-template-columns: 150px 1fr 46px 20px; align-items: center; gap: 10px; }
.fpty-reglage__nom { font-size: 13.5px; }
.fpty-reglage input { accent-color: var(--brun); width: 100%; }
.fpty-reglage__val { font-size: 12.5px; color: var(--terre); text-align: right; }
.fpty-reglage__zero { width: 20px; height: 20px; display: grid; place-items: center; padding: 0; background: none; border: 0; color: var(--sable); }
.fpty-aligne { margin-top: 14px; display: flex; flex-direction: column; gap: 4px; }
.fpty-dates { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.fpty-date { display: flex; flex-direction: column; align-items: flex-start; gap: 1px; padding: 8px 12px; text-align: left; background: var(--papier-clair); border: 1px solid var(--lin); border-radius: var(--r); color: var(--encre); }
.fpty-date--choisie { border-color: var(--encre); box-shadow: inset 0 0 0 1px var(--encre); }
.fpty-date__nom { font-size: 13.5px; font-weight: 500; }
.fpty-date__ex { font-family: var(--f-titre); font-style: italic; font-size: 14.5px; color: var(--terre); }
@media (max-width: 720px) { .fpty-reglage { grid-template-columns: 110px 1fr 40px 20px; } }
</style>
