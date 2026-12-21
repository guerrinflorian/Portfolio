<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// La date et l'heure, dans l'écriture choisie : en toutes lettres, en registre (trois cases),
// en chiffres romains, en grands chiffres, ou sur une seule ligne. Repli : « Date à venir ».
import type { FairePart, FairePartCompose } from '~/composables/mariage/useFairePart'

const props = defineProps<{ fp: FairePart; c: FairePartCompose; variante?: FairePart['date'] }>()
const lStyle = computed(() => props.variante ?? props.fp.date)
</script>

<template>
  <div class="fpd" :class="`fpd--${lStyle}`">
    <span v-if="!c.date.connue" class="fpd__inconnue fp-inconnu">{{ c.date.ligne }}</span>

    <template v-else-if="lStyle === 'lettres'">
      <span class="fp-pc fp-pc--fin">{{ c.date.jour }}</span>
      <span class="fpd__jour fp-dorable">{{ c.date.ligne }}</span>
      <span class="fp-pc fp-pc--fin">{{ c.date.annee }}</span>
      <span v-if="c.heure" class="fpd__heure fp-it">{{ c.heure }}</span>
    </template>

    <div v-else-if="lStyle === 'registre'" class="fpd__registre">
      <span class="fpd__case fp-pc fp-pc--fin">{{ c.date.jour }}</span>
      <span class="fpd__centre">
        <span class="fp-pc fp-pc--fin">{{ c.date.mois }}</span>
        <span class="fpd__jj fp-dorable">{{ Number(c.date.j) }}</span>
        <span class="fp-pc fp-pc--fin">{{ c.date.a }}</span>
      </span>
      <span class="fpd__case fp-pc fp-pc--fin">{{ fp.afficher.heure && c.heureCourte ? c.heureCourte : '·' }}</span>
    </div>

    <template v-else-if="lStyle === 'romains'">
      <span class="fpd__romains fp-dorable">{{ c.date.romains }}</span>
      <span class="fp-pc fp-pc--fin fpd__lettres">{{ c.date.complete }}</span>
      <span v-if="c.heure" class="fpd__heure fp-it">{{ c.heure }}</span>
    </template>

    <template v-else-if="lStyle === 'chiffres'">
      <span class="fpd__chiffres fp-dorable">{{ c.date.j }}<i>.</i>{{ c.date.m }}<i>.</i>{{ c.date.a }}</span>
      <span class="fp-pc fp-pc--fin">{{ c.date.jour }}<template v-if="c.heureCourte && fp.afficher.heure"> · {{ c.heureCourte }}</template></span>
    </template>

    <span v-else class="fp-pc fpd__ligne">{{ c.date.complete }}<template v-if="c.heureCourte && fp.afficher.heure"> · {{ c.heureCourte }}</template></span>
  </div>
</template>

<style scoped>
.fpd { display: flex; flex-direction: column; align-items: inherit; gap: calc(var(--u) * 0.3); }
.fpd__inconnue { font-size: calc(var(--u) * 5.4 * var(--fp-kt)); }
.fpd__jour { font-size: calc(var(--u) * 5.6 * var(--fp-kt)); line-height: 1.1; font-weight: 500; }
.fpd__heure { font-size: calc(var(--u) * 4 * var(--fp-kt)); margin-top: calc(var(--u) * 0.8); }
.fpd__registre { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: calc(var(--u) * 4); width: calc(var(--u) * 70); max-width: 100%; }
.fpd__case { border-top: calc(var(--u) * 0.14) solid; border-bottom: calc(var(--u) * 0.14) solid; border-color: color-mix(in srgb, currentColor 55%, transparent); padding: calc(var(--u) * 1.1) 0 calc(var(--u) * 0.9); font-size: calc(var(--u) * 2.2 * var(--fp-kt)); text-align: center; }
.fpd__centre { display: flex; flex-direction: column; align-items: center; }
.fpd__centre .fp-pc { font-size: calc(var(--u) * 2.2 * var(--fp-kt)); }
.fpd__jj { font-family: var(--fp-f-texte); font-size: calc(var(--u) * 12 * var(--fp-kt)); line-height: 0.95; font-weight: 500; font-variant-numeric: lining-nums; }
.fpd--romains { gap: calc(var(--u) * 1.2); }
.fpd__romains { font-family: var(--fp-f-caps); font-size: calc(var(--u) * 5.6 * var(--fp-kt)); letter-spacing: 0.2em; margin-right: -0.2em; font-weight: 500; line-height: 1; }
.fpd__lettres { font-size: calc(var(--u) * 2.05 * var(--fp-kt)); }
.fpd__chiffres { font-family: var(--fp-f-caps); font-size: calc(var(--u) * 7 * var(--fp-kt)); line-height: 1; font-weight: 400; letter-spacing: 0.04em; font-variant-numeric: lining-nums; }
.fpd__chiffres i { font-style: normal; color: var(--fp-orne); margin: 0 0.08em; }
.fpd__ligne { font-size: calc(var(--u) * 2.3 * var(--fp-kt)); }
</style>
