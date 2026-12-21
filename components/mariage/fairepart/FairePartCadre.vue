<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Cadres de la carte, tracés en SVG dans l'espace de la carte (largeur 100, hauteur selon le format) :
// filet, double filet, filets anglais, coins ornés, art déco, arche, festonné, pointillés,
// et les liserés intérieurs des découpes (timbre, ticket). Le bord frangé est une découpe du papier seule.
import type { FairePart } from '~/composables/mariage/useFairePart'

const props = defineProps<{ fp: FairePart; face: 'recto' | 'verso'; hauteur: number; peinture: string }>()
const H = computed(() => props.hauteur)
const lCouleur = computed(() => (props.peinture !== 'currentColor' ? props.peinture : 'var(--fp-encre)'))
const lOpacite = computed(() => (props.peinture !== 'currentColor' ? 1 : 0.55))

const rect = (i: number) => `M${i} ${i}H${100 - i}V${H.value - i}H${i}Z`
const lFeston = computed(() => {
  const i = 5; const p = 3.2
  const bord = (x0: number, y0: number, x1: number, y1: number, nx: number, ny: number) => {
    const L = Math.hypot(x1 - x0, y1 - y0); const n = Math.max(2, Math.round(L / p)); const ux = (x1 - x0) / n; const uy = (y1 - y0) / n
    let d = ''
    for (let k = 0; k < n; k++) {
      const cx = x0 + ux * (k + 0.5) + nx * p * 0.55; const cy = y0 + uy * (k + 0.5) + ny * p * 0.55
      d += `Q${cx.toFixed(2)} ${cy.toFixed(2)} ${(x0 + ux * (k + 1)).toFixed(2)} ${(y0 + uy * (k + 1)).toFixed(2)}`
    }
    return d
  }
  return `M${i} ${i}${bord(i, i, 100 - i, i, 0, -1)}${bord(100 - i, i, 100 - i, H.value - i, 1, 0)}${bord(100 - i, H.value - i, i, H.value - i, 0, 1)}${bord(i, H.value - i, i, i, -1, 0)}Z`
})
// Coin orné (haut-gauche) ; les autres coins par symétrie.
const mCoin = 'M5.5 17V9.2C5.5 7.2 7.2 5.5 9.2 5.5H17M7.2 14V10.4C7.2 8.6 8.6 7.2 10.4 7.2H14'
const mCoinDeco = 'M4 15H7.2V10.4H10.4V7.2H15V4M5.6 12.4H8.8V8.8H12.4V5.6'
const lCoins = computed(() => [
  'translate(0 0)', `translate(100 0) scale(-1 1)`, `translate(0 ${H.value}) scale(1 -1)`, `translate(100 ${H.value}) scale(-1 -1)`,
])
const lArche = computed(() => {
  const i = 6; const r = 50 - i
  return { ext: `M${i} ${H.value - i}V${i + r}A${r} ${r} 0 0 1 ${100 - i} ${i + r}V${H.value - i}Z`, int: `M${i + 1.3} ${H.value - i - 1.3}V${i + r}A${r - 1.3} ${r - 1.3} 0 0 1 ${100 - i - 1.3} ${i + r}V${H.value - i - 1.3}Z` }
})
</script>

<template>
  <svg
    v-if="fp.cadre !== 'aucun' && fp.cadre !== 'frange'" class="fp-cadre" :viewBox="`0 0 100 ${H.toFixed(2)}`" preserveAspectRatio="none"
    aria-hidden="true" fill="none" :stroke="lCouleur" :stroke-opacity="lOpacite" stroke-linecap="round"
  >
    <template v-if="fp.cadre === 'filet'"><path :d="rect(4.8)" stroke-width="0.18" /></template>
    <template v-else-if="fp.cadre === 'double'"><path :d="rect(4.4)" stroke-width="0.22" /><path :d="rect(5.3)" stroke-width="0.1" /></template>
    <template v-else-if="fp.cadre === 'anglais'">
      <path :d="`M7 7H93`" stroke-width="0.55" stroke-linecap="butt" /><path :d="`M7 7.75H93`" stroke-width="0.14" />
      <path :d="`M7 ${H - 7}H93`" stroke-width="0.55" stroke-linecap="butt" /><path :d="`M7 ${H - 7.75}H93`" stroke-width="0.14" />
    </template>
    <template v-else-if="fp.cadre === 'coins'">
      <path :d="rect(5.5)" stroke-width="0.1" />
      <g v-for="lT in lCoins" :key="lT" :transform="lT"><path :d="mCoin" stroke-width="0.24" /><path d="M8.7 8.7 9.9 7.5 11.1 8.7 9.9 9.9Z" stroke-width="0.14" /></g>
    </template>
    <template v-else-if="fp.cadre === 'artdeco'">
      <path :d="rect(3.6)" stroke-width="0.26" />
      <path :d="`M15 5.2H85M15 ${H - 5.2}H85M5.2 15V${H - 15}M94.8 15V${H - 15}`" stroke-width="0.12" />
      <g v-for="lT in lCoins" :key="lT" :transform="lT"><path :d="mCoinDeco" stroke-width="0.16" /><path d="M9.5 15A5.5 5.5 0 0 0 15 9.5" stroke-width="0.12" /></g>
      <path :d="`M46 3.6 50 1.8 54 3.6M46 ${H - 3.6} 50 ${H - 1.8} 54 ${H - 3.6}`" stroke-width="0.18" />
      <path :d="`M50 5.2V8M48.6 6.6 50 8 51.4 6.6M50 ${H - 5.2}V${H - 8}`" stroke-width="0.14" />
    </template>
    <template v-else-if="fp.cadre === 'arche'"><path :d="lArche.ext" stroke-width="0.2" /><path :d="lArche.int" stroke-width="0.09" /></template>
    <template v-else-if="fp.cadre === 'feston'"><path :d="lFeston" stroke-width="0.18" /><path :d="rect(6.9)" stroke-width="0.08" /></template>
    <template v-else-if="fp.cadre === 'pointilles'"><path :d="rect(5)" stroke-width="0.5" stroke-dasharray="0.01 1.4" /></template>
    <template v-else-if="fp.cadre === 'timbre'"><path :d="rect(5.4)" stroke-width="0.14" /></template>
    <template v-else-if="fp.cadre === 'ticket'"><path :d="rect(6.4)" stroke-width="0.14" stroke-dasharray="1.2 0.9" /></template>
  </svg>
</template>

<style scoped>
.fp-cadre { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 1; overflow: visible; }
.fp-cadre path { vector-effect: none; }
</style>
