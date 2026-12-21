<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Brin séché glissé sous la ficelle (ou sous le cachet) : lavande, olivier, eucalyptus, gypsophile, blé, fougère.
// Dessin horizontal, la tige part de (0, 10) vers la droite ; le parent l'oriente.
import type { BrinSeche } from '~/composables/mariage/useFairePartPage'

const props = defineProps<{ brin: BrinSeche }>()

const lOlivier = computed(() => tracerRameau({ points: [[0, 10], [18, 9], [36, 7], [58, 4]], feuilles: 9, longueur: 7.6, largeur: 0.22, ouverture: 32, graine: 12, nervures: true }))
const lFougere = computed(() => {
  const lF: string[] = []
  for (let lI = 0; lI < 13; lI++) {
    const lX = 10 + lI * 3.7
    const lL = 7.2 * (1 - lI / 15)
    const lY = 10 - lI * 0.28
    lF.push(`M${lX} ${lY}c${lL * 0.3} ${-lL * 0.55} ${lL * 0.75} ${-lL * 0.8} ${lL * 1.05} ${-lL * 0.75}c${-lL * 0.25} ${lL * 0.45} ${-lL * 0.6} ${lL * 0.72} ${-lL * 1.05} ${lL * 0.75}Z`)
    lF.push(`M${lX + 0.6} ${lY}c${lL * 0.3} ${lL * 0.55} ${lL * 0.75} ${lL * 0.8} ${lL * 1.05} ${lL * 0.75}c${-lL * 0.25} ${-lL * 0.45} ${-lL * 0.6} ${-lL * 0.72} ${-lL * 1.05} ${-lL * 0.75}Z`)
  }
  return lF
})
const lEucalyptus = [
  { x: 12, y: 6.4, r: 3.6 }, { x: 18, y: 13.2, r: 3.8 }, { x: 25, y: 5.6, r: 3.4 }, { x: 31, y: 12.4, r: 3.4 },
  { x: 37.6, y: 5.4, r: 3 }, { x: 43, y: 11.2, r: 2.8 }, { x: 48.6, y: 6, r: 2.4 }, { x: 53, y: 9.6, r: 2 },
]
const lGypso = computed(() => {
  const lPts: { x: number; y: number; r: number }[] = []
  const lCentres = [[30, 4], [40, 8], [48, 3.5], [54, 9], [36, 13.5], [46, 14.5]]
  let lA = 7
  const lAlea = () => { lA = (lA * 9301 + 49297) % 233280; return lA / 233280 }
  for (const [lX, lY] of lCentres) for (let lK = 0; lK < 7; lK++) lPts.push({ x: lX + (lAlea() - 0.5) * 5.4, y: lY + (lAlea() - 0.5) * 4.6, r: 0.75 + lAlea() * 0.5 })
  return { pts: lPts, tiges: lCentres.map(([lX, lY]) => `M${Math.max(0, lX - 16)} ${10 - (lX - 16) * 0.04}Q${lX - 6} ${lY + 3} ${lX} ${lY}`) }
})
</script>

<template>
  <svg class="fp-brin" viewBox="0 0 62 20" aria-hidden="true">
    <g v-if="brin === 'lavande'">
      <path d="M0 10.4C20 10 36 9 58 6.6" fill="none" stroke="#8e9670" stroke-width="0.8" stroke-linecap="round" />
      <path d="M14 10.2c4 1.4 7 3.4 9 6M20 10c2.6-2 5.2-3 8-3.2" fill="none" stroke="#8e9670" stroke-width="0.5" stroke-linecap="round" />
      <g v-for="lK in 12" :key="lK">
        <ellipse :cx="28 + lK * 2.6" :cy="9.2 - lK * 0.22 - 1.4" rx="1.6" ry="1.05" :fill="lK % 2 ? '#8c7fa3' : '#a194b6'" :transform="`rotate(-28 ${28 + lK * 2.6} ${9.2 - lK * 0.22 - 1.4})`" />
        <ellipse :cx="28.8 + lK * 2.6" :cy="9.2 - lK * 0.22 + 1.2" rx="1.6" ry="1.05" :fill="lK % 2 ? '#9d90b2' : '#7e7196'" :transform="`rotate(28 ${28.8 + lK * 2.6} ${9.2 - lK * 0.22 + 1.2})`" />
      </g>
    </g>

    <g v-else-if="brin === 'olivier'">
      <path :d="lOlivier.tige" fill="none" stroke="#7a6a52" stroke-width="0.7" stroke-linecap="round" />
      <g v-for="(lF, lI) in lOlivier.feuilles" :key="lI" :transform="lF.transform"><path :d="lF.d" :fill="lI % 3 ? '#8d977a' : '#b2b8a0'" stroke="#5f6650" stroke-width="0.25" /><path :d="lF.nervure" fill="none" stroke="#d6d9c8" stroke-width="0.25" /></g>
    </g>

    <g v-else-if="brin === 'eucalyptus'">
      <path d="M0 10.4C18 10 36 9.4 56 8.6" fill="none" stroke="#7d6a5a" stroke-width="0.7" stroke-linecap="round" />
      <g v-for="(lE, lI) in lEucalyptus" :key="lI">
        <path :d="`M${lE.x} 10 ${lE.x} ${lE.y}`" stroke="#7d6a5a" stroke-width="0.4" />
        <circle :cx="lE.x" :cy="lE.y" :r="lE.r" :fill="lI % 2 ? '#93a69d' : '#a8b8ae'" stroke="#62766e" stroke-width="0.3" />
        <path :d="`M${lE.x} ${lE.y + lE.r * 0.7}V${lE.y - lE.r * 0.6}`" stroke="#cfd9d2" stroke-width="0.25" />
      </g>
    </g>

    <g v-else-if="brin === 'gypsophile'">
      <path d="M0 10.4C10 10.2 18 10 26 9.4" fill="none" stroke="#9a9f86" stroke-width="0.6" stroke-linecap="round" />
      <path v-for="(lT, lI) in lGypso.tiges" :key="lI" :d="lT" fill="none" stroke="#9a9f86" stroke-width="0.35" />
      <circle v-for="(lP, lI) in lGypso.pts" :key="`p${lI}`" :cx="lP.x" :cy="lP.y" :r="lP.r" fill="#faf7ef" stroke="#c9c5b8" stroke-width="0.2" />
    </g>

    <g v-else-if="brin === 'ble'">
      <path d="M0 10.6C14 10.4 26 10 34 9.6" fill="none" stroke="#c19f5f" stroke-width="0.8" stroke-linecap="round" />
      <g v-for="lK in 9" :key="lK">
        <ellipse :cx="32 + lK * 2.6" :cy="8.2" rx="2" ry="1.2" fill="#d6b46d" stroke="#a7843f" stroke-width="0.25" :transform="`rotate(-30 ${32 + lK * 2.6} 8.2)`" />
        <ellipse :cx="33 + lK * 2.6" :cy="11.2" rx="2" ry="1.2" fill="#cfa960" stroke="#a7843f" stroke-width="0.25" :transform="`rotate(30 ${33 + lK * 2.6} 11.2)`" />
        <path :d="`M${33 + lK * 2.6} 7.2l6 -5.4M${34 + lK * 2.6} 12.2l6 5`" stroke="#c9ab6c" stroke-width="0.2" />
      </g>
    </g>

    <g v-else-if="brin === 'fougere'">
      <path d="M0 10.4C20 10.2 38 8.8 58 6.4" fill="none" stroke="#7a7f58" stroke-width="0.6" stroke-linecap="round" />
      <path v-for="(lD, lI) in lFougere" :key="lI" :d="lD" :fill="lI % 4 < 2 ? '#8f9867' : '#a3a97c'" />
    </g>
  </svg>
</template>

<style scoped>
.fp-brin { display: block; width: 100%; height: auto; overflow: visible; }
</style>
