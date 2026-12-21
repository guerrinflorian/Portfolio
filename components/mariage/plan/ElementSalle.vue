<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Élément décoratif de la salle, dessiné au trait comme sur un plan d'architecte de carnet :
// piste (parquet en damier), buffet (plats), bar (tabourets), musique (platines), entrée (porte battante),
// photobooth (appareil), scène (planches), cheminée (âtre hachuré), ou simple cadre avec un libellé.
// Rendu en <svg> (x, y optionnels) : utilisable tel quel à l'écran et imbriqué dans le plan imprimé.
import type { ElementSalle } from '~/composables/mariage/plan/elements'
import { CATALOGUE_ELEMENTS } from '~/composables/mariage/plan/elements'

const props = defineProps<{ element: ElementSalle; x?: number; y?: number; impression?: boolean }>()
const lL = computed(() => props.element.l)
const lH = computed(() => props.element.h)
const lTexte = computed(() => props.element.libelle || CATALOGUE_ELEMENTS.find((pC) => pC.sorte === props.element.sorte)?.libelle || '')
const lDamier = computed(() => {
  const lC = 24
  const lCases: { x: number; y: number }[] = []
  for (let lY = 8; lY + lC <= lH.value - 8 + 0.1; lY += lC) for (let lX = 8; lX + lC <= lL.value - 8 + 0.1; lX += lC) if ((Math.round((lX - 8) / lC) + Math.round((lY - 8) / lC)) % 2 === 0) lCases.push({ x: lX, y: lY })
  return lCases
})
const lPlats = computed(() => { const lN = Math.max(2, Math.floor((lL.value - 20) / 46)); return Array.from({ length: lN }, (_, pI) => 10 + ((lL.value - 20) / lN) * (pI + 0.5)) })
const lTabourets = computed(() => { const lN = Math.max(2, Math.floor((lL.value - 20) / 32)); return Array.from({ length: lN }, (_, pI) => 10 + ((lL.value - 20) / lN) * (pI + 0.5)) })
const lPlanches = computed(() => { const lR: number[] = []; for (let lX = 22; lX < lL.value - 6; lX += 22) lR.push(lX); return lR })
const lHachures = computed(() => { const lR: number[] = []; for (let lX = -lH.value; lX < lL.value; lX += 7) lR.push(lX); return lR })
const lTexteEnBas = computed(() => ['buffet', 'bar', 'entree', 'cheminee', 'musique', 'photobooth'].includes(props.element.sorte))
</script>

<template>
  <svg class="es" :class="{ 'es--impression': impression }" :x="x" :y="y" :width="lL" :height="lH" :viewBox="`0 0 ${lL} ${lH}`" overflow="visible">
    <!-- Piste de danse : parquet en damier -->
    <g v-if="element.sorte === 'piste'">
      <rect x="1" y="1" :width="lL - 2" :height="lH - 2" class="es__trait es__fond" />
      <rect x="6" y="6" :width="lL - 12" :height="lH - 12" class="es__fin" />
      <rect v-for="(lC, lI) in lDamier" :key="lI" :x="lC.x" :y="lC.y" width="24" height="24" class="es__case" />
    </g>
    <!-- Buffet : longue table et plats -->
    <g v-else-if="element.sorte === 'buffet'">
      <rect x="1" y="1" :width="lL - 2" :height="lH * 0.62" class="es__trait es__fond" />
      <ellipse v-for="(lX, lI) in lPlats" :key="lI" :cx="lX" :cy="lH * 0.31" :rx="Math.min(16, lH * 0.22)" :ry="Math.min(9, lH * 0.14)" class="es__fin" />
    </g>
    <!-- Bar : comptoir et tabourets -->
    <g v-else-if="element.sorte === 'bar'">
      <rect x="1" y="1" :width="lL - 2" :height="lH * 0.45" class="es__trait es__fond" />
      <line x1="6" :y1="lH * 0.45 - 6" :x2="lL - 6" :y2="lH * 0.45 - 6" class="es__fin" />
      <circle v-for="(lX, lI) in lTabourets" :key="lI" :cx="lX" :cy="lH * 0.6" r="6" class="es__fin es__fond" />
    </g>
    <!-- Musique : console et platines -->
    <g v-else-if="element.sorte === 'musique'">
      <rect x="1" y="1" :width="lL - 2" :height="lH * 0.62" class="es__trait es__fond" />
      <circle :cx="lL * 0.3" :cy="lH * 0.31" :r="Math.min(lH * 0.2, lL * 0.14)" class="es__fin" />
      <circle :cx="lL * 0.3" :cy="lH * 0.31" r="2" class="es__plein" />
      <circle :cx="lL * 0.7" :cy="lH * 0.31" :r="Math.min(lH * 0.2, lL * 0.14)" class="es__fin" />
      <circle :cx="lL * 0.7" :cy="lH * 0.31" r="2" class="es__plein" />
    </g>
    <!-- Entrée : mur, ouverture et battant de porte -->
    <g v-else-if="element.sorte === 'entree'">
      <line x1="0" y1="2" :x2="lL * 0.2" y2="2" class="es__mur" />
      <line :x1="lL * 0.8" y1="2" :x2="lL" y2="2" class="es__mur" />
      <line :x1="lL * 0.2" y1="2" :x2="lL * 0.2" :y2="2 + lL * 0.6 * 0.5" class="es__fin" />
      <path :d="`M ${lL * 0.2} ${2 + lL * 0.3} A ${lL * 0.3} ${lL * 0.3} 0 0 0 ${lL * 0.5} 2`" class="es__fin es__pointille" />
      <path :d="`M ${lL * 0.5} ${lH * 0.42} l 0 -9 m -4 4 l 4 -4 l 4 4`" class="es__fin" />
    </g>
    <!-- Photobooth : cadre et appareil -->
    <g v-else-if="element.sorte === 'photobooth'">
      <rect x="1" y="1" :width="lL - 2" :height="lH * 0.72" class="es__trait es__fond es__pointille" />
      <rect :x="lL / 2 - 16" :y="lH * 0.36 - 11" width="32" height="22" class="es__fin es__fond" />
      <circle :cx="lL / 2" :cy="lH * 0.36" r="6.5" class="es__fin" />
      <rect :x="lL / 2 - 6" :y="lH * 0.36 - 15" width="10" height="4" class="es__fin" />
    </g>
    <!-- Scène : estrade en planches -->
    <g v-else-if="element.sorte === 'scene'">
      <rect x="1" y="1" :width="lL - 2" :height="lH - 2" class="es__trait es__fond" />
      <line v-for="lX in lPlanches" :key="lX" :x1="lX" y1="5" :x2="lX" :y2="lH - 5" class="es__planche" />
    </g>
    <!-- Cheminée : âtre hachuré -->
    <g v-else-if="element.sorte === 'cheminee'">
      <clipPath :id="`es-c-${element.id}`"><rect x="1" y="1" :width="lL - 2" :height="lH * 0.5" /></clipPath>
      <rect x="1" y="1" :width="lL - 2" :height="lH * 0.5" class="es__trait es__fond" />
      <g :clip-path="`url(#es-c-${element.id})`"><line v-for="lX in lHachures" :key="lX" :x1="lX" :y1="lH * 0.5" :x2="lX + lH * 0.5" y2="0" class="es__hachure" /></g>
      <path :d="`M ${lL * 0.3} ${lH * 0.5} L ${lL * 0.3} ${lH * 0.3} Q ${lL * 0.5} ${lH * 0.06} ${lL * 0.7} ${lH * 0.3} L ${lL * 0.7} ${lH * 0.5}`" class="es__fin es__fond" />
    </g>
    <!-- Libellé libre -->
    <rect v-else x="1" y="1" :width="lL - 2" :height="lH - 2" class="es__trait es__pointille es__fond" />

    <text
      class="es__texte" :class="{ 'es__texte--fort': !lTexteEnBas }" text-anchor="middle" dominant-baseline="middle"
      :x="lL / 2" :y="lTexteEnBas ? lH - 8 : lH / 2"
    >{{ lTexte }}</text>
  </svg>
</template>

<style scoped>
.es { display: block; overflow: visible; }
.es__trait { fill: none; stroke: var(--brun, #5a3f2e); stroke-width: 1.2; }
.es__fin { fill: none; stroke: var(--terre, #75614f); stroke-width: 1; }
.es__fond { fill: var(--papier-clair, #faf6ee); }
.es__plein { fill: var(--terre, #75614f); }
.es__case { fill: var(--kraft, #e3d5bd); opacity: 0.55; }
.es__planche { stroke: var(--lin-fonce, #c4b293); stroke-width: 1; }
.es__hachure { stroke: var(--lin-fonce, #c4b293); stroke-width: 1; }
.es__mur { stroke: var(--encre, #33251b); stroke-width: 4; }
.es__pointille { stroke-dasharray: 4 3; }
.es__texte { font-family: var(--f-titre, 'Cormorant Garamond', serif); font-style: italic; font-size: 14px; fill: var(--terre, #75614f); }
.es__texte--fort { font-size: 17px; fill: var(--encre, #33251b); paint-order: stroke; stroke: var(--papier-clair, #faf6ee); stroke-width: 5px; stroke-linejoin: round; }
.es--impression .es__fond { fill: #fffdf8; }
</style>
