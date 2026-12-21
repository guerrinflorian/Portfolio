<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Rendu SVG d'une liste de groupes de tracés (bibliothèque de motifs). À placer dans un <svg> parent.
// `peinture` : couleur CSS ou référence de dégradé (dorure, ex. « url(#…) ») ; `trait` : épaisseur en unités du parent.
import type { Groupe } from '~/composables/mariage/useFairePartMotifs'

// `fruit` : couleur des fruits (citrons, mirabelles, olives), pour un feuillage à l'encre et des fruits en accent.
withDefaults(defineProps<{ groupes: Groupe[]; peinture?: string; trait?: number; lavis?: number; fruit?: string }>(), {
  peinture: 'currentColor', trait: 0.22, lavis: 0.14, fruit: '',
})
</script>

<template>
  <g :stroke="peinture" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g v-for="(lG, lI) in groupes" :key="lI" :transform="lG.transform" :stroke-width="trait / (lG.echelle ?? 1)">
      <template v-for="(lT, lJ) in lG.traces" :key="lJ">
        <path v-if="lT.t === 'plein'" :d="lT.d" :fill="peinture" stroke="none" />
        <path v-else-if="lT.t === 'lavisSeul'" :d="lT.d" :fill="peinture" :fill-opacity="lavis * 1.15" stroke="none" />
        <path v-else-if="lT.t === 'lavis'" :d="lT.d" :fill="peinture" :fill-opacity="lavis" />
        <path v-else-if="lT.t === 'papier'" :d="lT.d" fill="var(--fp-papier)" />
        <path v-else-if="lT.t === 'fruit'" :d="lT.d" :fill="fruit || peinture" :fill-opacity="fruit ? 0.62 : lavis * 1.6" />
        <path v-else-if="lT.t === 'fin'" :d="lT.d" :stroke-width="(trait * 0.6) / (lG.echelle ?? 1)" />
        <path v-else :d="lT.d" />
      </template>
    </g>
  </g>
</template>
