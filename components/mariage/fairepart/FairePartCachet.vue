<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Cachet de cire au monogramme. Pas de dégradé : le relief vient de tracés décalés
// (ombre en bas à droite, reflet en haut à gauche), comme une empreinte de matrice dans la cire.
import { FP_CIRES, type CireCachet } from '~/composables/mariage/useFairePart'

const props = withDefaults(defineProps<{ cire?: CireCachet; lettres?: [string, string]; graine?: number }>(), {
  cire: 'brique', lettres: () => ['F', 'L'] as [string, string], graine: 3,
})

const lTeinte = computed(() => FP_CIRES[props.cire] ?? FP_CIRES.brique)

// Contour de cire écrasée : rayon irrégulier, deux coulures plus marquées, lissé en quadratiques.
const lContour = computed(() => {
  let lA = props.graine * 9301 + 49297
  const lAlea = () => { lA = (lA * 9301 + 49297) % 233280; return lA / 233280 }
  const lN = 22
  const lPts: [number, number][] = []
  for (let lI = 0; lI < lN; lI++) {
    const lT = (lI / lN) * Math.PI * 2
    let lR = 43 + lAlea() * 3.2
    if (lI === 4 || lI === 15) lR += 2.8
    lPts.push([50 + lR * Math.cos(lT), 50 + lR * Math.sin(lT)])
  }
  const lMil = (pA: [number, number], pB: [number, number]) => [(pA[0] + pB[0]) / 2, (pA[1] + pB[1]) / 2]
  const lDepart = lMil(lPts[lN - 1], lPts[0])
  let lD = `M${lDepart[0].toFixed(2)} ${lDepart[1].toFixed(2)}`
  for (let lI = 0; lI < lN; lI++) {
    const lP = lPts[lI]; const lM = lMil(lP, lPts[(lI + 1) % lN])
    lD += `Q${lP[0].toFixed(2)} ${lP[1].toFixed(2)} ${lM[0].toFixed(2)} ${lM[1].toFixed(2)}`
  }
  return `${lD}Z`
})

// Petits rameaux gravés au bas de l'anneau.
const lRameaux = computed(() => [
  tracerRameau({ points: [[48, 78], [38, 77], [30, 72], [25, 64]], feuilles: 4, longueur: 6, largeur: 0.32, ouverture: 42, graine: 4, nervures: false }),
  tracerRameau({ points: [[52, 78], [62, 77], [70, 72], [75, 64]], feuilles: 4, longueur: 6, largeur: 0.32, ouverture: 42, graine: 8, nervures: false }),
])
</script>

<template>
  <svg class="fp-cachet" viewBox="0 0 100 100" role="img" :aria-label="`Cachet de cire ${lettres[0]} et ${lettres[1]}`">
    <!-- ombre portée nette, décalée (pas de flou) -->
    <path :d="lContour" :fill="lTeinte.ombre" opacity="0.35" transform="translate(1.6 2.2)" />
    <path :d="lContour" :fill="lTeinte.cire" />
    <!-- bourrelet : la cire remonte au bord de l'empreinte -->
    <circle cx="50" cy="50" r="35.5" fill="none" :stroke="lTeinte.reflet" stroke-width="1.6" opacity="0.7" />
    <circle cx="50.6" cy="50.8" r="33.4" fill="none" :stroke="lTeinte.ombre" stroke-width="1.6" />
    <circle cx="50" cy="50" r="31.2" fill="none" :stroke="lTeinte.ombre" stroke-width="0.5" opacity="0.6" />
    <!-- reflets de surface -->
    <path d="M21 34a33 33 0 0 1 17-15" fill="none" :stroke="lTeinte.reflet" stroke-width="2.2" stroke-linecap="round" opacity="0.55" />
    <path d="M17 45a35 35 0 0 1 1.6-5" fill="none" :stroke="lTeinte.reflet" stroke-width="1.6" stroke-linecap="round" opacity="0.45" />
    <!-- monogramme en relief : reflet décalé puis creux -->
    <g class="fp-cachet__lettres" text-anchor="middle">
      <g :fill="lTeinte.reflet" opacity="0.8" transform="translate(-0.7 -0.7)">
        <text x="38" y="58" font-size="30">{{ lettres[0] }}</text>
        <text x="50" y="52" font-size="13" font-style="italic">&amp;</text>
        <text x="62" y="62" font-size="30">{{ lettres[1] }}</text>
      </g>
      <g :fill="lTeinte.ombre">
        <text x="38" y="58" font-size="30">{{ lettres[0] }}</text>
        <text x="50" y="52" font-size="13" font-style="italic">&amp;</text>
        <text x="62" y="62" font-size="30">{{ lettres[1] }}</text>
      </g>
    </g>
    <g fill="none" :stroke="lTeinte.ombre" stroke-width="0.7" stroke-linecap="round">
      <g v-for="(lR, lI) in lRameaux" :key="lI">
        <path :d="lR.tige" />
        <path v-for="(lF, lJ) in lR.feuilles" :key="lJ" :d="lF.d" :transform="lF.transform" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.fp-cachet { display: block; width: 100%; height: auto; overflow: visible; }
.fp-cachet__lettres { font-family: 'Cormorant Garamond', Garamond, serif; font-weight: 500; }
</style>
