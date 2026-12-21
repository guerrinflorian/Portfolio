<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Ornements dessinés au trait pour le faire-part (couleur : currentColor).
//   couronne  : deux rameaux d'olivier en cercle, nœud de ruban en bas (monogramme)
//   guirlande : deux rameaux partant du centre, en arc (tête du modèle botanique)
//   angle     : branches qui suivent un coin de la carte
//   rameau    : brin horizontal (séparateur)
//   brin      : petite tige verticale
//   fleuron   : filet calligraphique avec losange central
// `lavis` ajoute un voile très pâle dans les feuilles, comme un passage d'aquarelle.
import type { Rameau } from '~/composables/mariage/useFairePartDessin'

const props = withDefaults(defineProps<{
  nom: 'couronne' | 'guirlande' | 'angle' | 'rameau' | 'brin' | 'fleuron'
  trait?: number
  lavis?: boolean
}>(), { trait: 1, lavis: false })

// Arc de cercle approché par une Bézier cubique (angles en degrés, repère SVG).
function arc(pCx: number, pCy: number, pR: number, pA0: number, pA1: number) {
  const lR0 = (pA0 * Math.PI) / 180; const lR1 = (pA1 * Math.PI) / 180
  const lK = (4 / 3) * Math.tan((lR1 - lR0) / 4) * pR
  const lP0: [number, number] = [pCx + pR * Math.cos(lR0), pCy + pR * Math.sin(lR0)]
  const lP3: [number, number] = [pCx + pR * Math.cos(lR1), pCy + pR * Math.sin(lR1)]
  return [lP0, [lP0[0] - lK * Math.sin(lR0), lP0[1] + lK * Math.cos(lR0)], [lP3[0] + lK * Math.sin(lR1), lP3[1] - lK * Math.cos(lR1)], lP3] as [[number, number], [number, number], [number, number], [number, number]]
}

const lDessin = computed(() => {
  switch (props.nom) {
    case 'couronne': {
      const lGauche = tracerRameau({ points: arc(100, 100, 76, 82, 228), feuilles: 13, longueur: 19, largeur: 0.27, ouverture: 36, graine: 11 })
      const lDroite = tracerRameau({ points: miroir(arc(100, 100, 76, 82, 228), 100), feuilles: 13, longueur: 19, largeur: 0.27, ouverture: 36, graine: 23 })
      return {
        vue: '-8 -6 216 214',
        rameaux: [lGauche, lDroite],
        // Nœud de ruban, tracé d'un seul geste, et ses deux pans.
        extras: [
          'M100 176c-5-6-15-9-17-4s8 7 17 4c9 3 19 1 17-4s-12-2-17 4',
          'M99 177c-4 6-9 11-15 14', 'M101 177c3 7 7 12 13 16',
        ],
        baies: [] as [number, number, number][],
      }
    }
    case 'guirlande': {
      const lG = tracerRameau({ points: [[150, 62], [118, 74], [62, 66], [14, 34]], feuilles: 12, longueur: 20, largeur: 0.3, ouverture: 40, graine: 5 })
      const lD = tracerRameau({ points: [[150, 62], [182, 74], [238, 66], [286, 34]], feuilles: 12, longueur: 20, largeur: 0.3, ouverture: 40, graine: 9 })
      const lG2 = tracerRameau({ points: [[146, 60], [126, 52], [104, 40], [92, 22]], feuilles: 5, longueur: 13, largeur: 0.34, ouverture: 44, graine: 3 })
      const lD2 = tracerRameau({ points: [[154, 60], [174, 52], [196, 40], [208, 22]], feuilles: 5, longueur: 13, largeur: 0.34, ouverture: 44, graine: 4 })
      return {
        vue: '0 6 300 84', rameaux: [lG, lD, lG2, lD2], extras: [] as string[],
        baies: [[150, 66, 2.2], [144, 70, 1.7], [156, 70, 1.7], [139, 64, 1.4], [161, 64, 1.4]] as [number, number, number][],
      }
    }
    case 'angle': {
      const lA = tracerRameau({ points: [[2, 14], [50, 4], [110, 2], [176, 12]], feuilles: 11, longueur: 17, largeur: 0.29, ouverture: 40, graine: 31 })
      const lB = tracerRameau({ points: [[14, 2], [4, 50], [2, 110], [12, 176]], feuilles: 11, longueur: 17, largeur: 0.29, ouverture: 40, graine: 37 })
      const lC = tracerRameau({ points: [[10, 10], [30, 26], [48, 44], [66, 70]], feuilles: 5, longueur: 13, largeur: 0.34, ouverture: 42, graine: 41 })
      return { vue: '-6 -6 196 196', rameaux: [lA, lB, lC], extras: [] as string[], baies: [[9, 9, 2], [16, 6, 1.4], [6, 16, 1.4]] as [number, number, number][] }
    }
    case 'rameau': {
      const lR = tracerRameau({ points: [[8, 30], [56, 40], [128, 14], [192, 22]], feuilles: 11, longueur: 15, largeur: 0.28, ouverture: 38, graine: 17 })
      return { vue: '0 4 200 48', rameaux: [lR], extras: [] as string[], baies: [] as [number, number, number][] }
    }
    case 'brin': {
      const lR = tracerRameau({ points: [[20, 78], [24, 56], [16, 30], [20, 6]], feuilles: 6, longueur: 12, largeur: 0.3, ouverture: 46, alternees: false, graine: 2 })
      return { vue: '2 0 36 82', rameaux: [lR], extras: [] as string[], baies: [] as [number, number, number][] }
    }
    default: // fleuron
      return {
        vue: '0 0 200 24', rameaux: [] as Rameau[], baies: [[88, 12, 0.9], [112, 12, 0.9]] as [number, number, number][],
        extras: [
          'M100 7.5 104.5 12 100 16.5 95.5 12Z',
          'M84 12H34c-5 0-8.5-3.4-6-6 2-2 5.2-.4 4.4 2',
          'M116 12h50c5 0 8.5-3.4 6-6-2-2-5.2-.4-4.4 2',
        ],
      }
  }
})
</script>

<template>
  <svg class="fp-orne" :viewBox="lDessin.vue" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" :stroke-width="trait" stroke-linecap="round" stroke-linejoin="round">
      <g v-for="(lR, lI) in lDessin.rameaux" :key="lI">
        <path :d="lR.tige" />
        <g v-for="(lF, lJ) in lR.feuilles" :key="lJ" :transform="lF.transform">
          <path :d="lF.d" :fill="lavis ? 'currentColor' : 'none'" :fill-opacity="lavis ? 0.13 : 0" />
          <path v-if="lF.nervure" :d="lF.nervure" :stroke-width="trait * 0.6" />
        </g>
      </g>
      <path v-for="(lE, lI) in lDessin.extras" :key="`e${lI}`" :d="lE" />
    </g>
    <circle v-for="(lB, lI) in lDessin.baies" :key="`b${lI}`" :cx="lB[0]" :cy="lB[1]" :r="lB[2]" fill="currentColor" />
  </svg>
</template>

<style scoped>
.fp-orne { display: block; width: 100%; height: auto; overflow: visible; }
</style>
