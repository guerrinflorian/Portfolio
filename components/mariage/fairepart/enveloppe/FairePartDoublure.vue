<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Motifs de doublure d'enveloppe, dessinés en SVG (à poser dans un <defs>). Chaque motif est un <pattern>
// d'identifiant `id`, à deux teintes : `encre` (le dessin) et `fond` (le papier de la doublure).
// Les fruits (citrons, mirabelles, olives) gardent leur couleur naturelle ; le feuillage prend l'encre.
// `echelle` agrandit ou réduit le motif. `image` : doublure taillée dans une photo téléversée.
import { melangerTeintes, type MotifDoublure } from '~/composables/mariage/useFairePartPage'
import type { ImageFairePart } from '~/composables/mariage/useFairePart'

const props = withDefaults(defineProps<{
  id: string
  motif: MotifDoublure
  encre: string
  fond: string
  echelle?: number
  image?: ImageFairePart | null
  uni?: string                 // couleur quand motif = 'aucune'
  cadre?: [number, number]     // zone couverte par l'image (unités du dessin)
}>(), { echelle: 1, image: null, uni: '#b89c74', cadre: () => [162, 114] as [number, number] })

const lSecond = computed(() => melangerTeintes(props.encre, props.fond, 0.5))
const lPale = computed(() => melangerTeintes(props.encre, props.fond, 0.78))
const lTrait = computed(() => melangerTeintes(props.encre, '#1e140d', 0.35))
const lT = computed(() => `scale(${props.echelle})`)

// Rameaux pré-tracés (déterministes)
const lOlivier = computed(() => [
  tracerRameau({ points: [[3, 22], [8, 17], [12, 12], [19, 6]], feuilles: 7, longueur: 5.6, largeur: 0.2, ouverture: 34, graine: 21, nervures: false }),
  tracerRameau({ points: [[17, 27], [21, 25], [25, 22], [28, 18]], feuilles: 4, longueur: 4.6, largeur: 0.2, ouverture: 36, graine: 4, nervures: false, bourgeon: false }),
])
const lJouy = computed(() => [
  tracerRameau({ points: [[3, 26], [9, 24], [15, 22], [26, 23]], feuilles: 5, longueur: 4.2, largeur: 0.38, ouverture: 44, graine: 2, nervures: true }),
  tracerRameau({ points: [[36, 16], [40, 13], [44, 12], [50, 13]], feuilles: 4, longueur: 3.6, largeur: 0.36, ouverture: 44, graine: 6, nervures: true }),
  tracerRameau({ points: [[2, 48], [6, 44], [10, 42], [15, 41.5]], feuilles: 4, longueur: 3.4, largeur: 0.36, ouverture: 44, graine: 13, nervures: true }),
])
// Marbré : courbes périodiques (en x sur 120, en y sur 64), voisines semblables → bandes qui ondulent ensemble
function courbe(pI: number, pY: number): string {
  const lA = (2 * Math.PI * pI) / 16                       // période 16 courbes = hauteur de la tuile
  const lP1 = 1.3 * Math.sin(lA); const lP2 = 1.6 * Math.cos(lA) + 1.3
  let lD = ''
  for (let lX = 0; lX <= 120; lX += 4) {
    const lY = pY + 3.4 * Math.sin((2 * Math.PI * lX) / 120 + lP1) + 1.6 * Math.sin((4 * Math.PI * lX) / 120 + lP2) + 0.7 * Math.sin((10 * Math.PI * lX) / 120 + 2 * lA)
    lD += `${lX ? 'L' : 'M'}${lX} ${lY.toFixed(2)}`
  }
  return lD
}
function inverse(pD: string) { return pD.slice(1).split('L').reverse().map((pP, pK) => (pK ? 'L' : 'L') + pP).join('') }
const lMarbre = computed(() => {
  const lN = 16; const lPas = 64 / lN
  const lCouleurs = [props.encre, props.fond, lSecond.value, props.fond, lPale.value, props.fond, props.encre, lPale.value]
  const lBandes: { d: string; c: string; o: number }[] = []
  for (let lI = -1; lI < lN + 1; lI++) {
    const lHaut = courbe(lI, lI * lPas); const lBas = courbe(lI + 1, (lI + 1) * lPas)
    const lCouleur = lCouleurs[((lI % lCouleurs.length) + lCouleurs.length) % lCouleurs.length]
    if (lCouleur === props.fond) continue
    const lFine = lCouleur === props.encre
    lBandes.push({ d: `${lHaut}${inverse(lFine ? courbe(lI + 0.35, (lI + 0.35) * lPas) : lBas)}Z`, c: lCouleur, o: lFine ? 0.9 : 0.75 })
  }
  return lBandes
})
const lVeines = computed(() => Array.from({ length: 6 }, (_, pI) => courbe(pI * 3 + 1.5, (pI * 3 + 1.5) * 4)))

// Éventails art déco / écailles : rangées décalées, dessinées du haut vers le bas (chacune recouvre la précédente)
const lEventails = [[0, 0], [18, 0], [9, 5], [0, 10], [18, 10], [9, 15]]
const lEcailles = [[0, 0], [10, 0], [5, 3.5], [0, 7], [10, 7], [5, 10.5]]
function arc(pCx: number, pCy: number, pR: number) { return `M${pCx - pR} ${pCy}A${pR} ${pR} 0 0 1 ${pCx + pR} ${pCy}` }
function rayons(pCx: number, pCy: number) {
  let lD = ''
  for (let lI = 1; lI < 8; lI++) {
    const lA = Math.PI + (lI * Math.PI) / 8
    lD += `M${(pCx + 4.3 * Math.cos(lA)).toFixed(2)} ${(pCy + 4.3 * Math.sin(lA)).toFixed(2)}L${(pCx + 6.4 * Math.cos(lA)).toFixed(2)} ${(pCy + 6.4 * Math.sin(lA)).toFixed(2)}`
  }
  return lD
}
// Fleurette liberty : 5 pétales ronds
function fleur(pX: number, pY: number, pR: number, pRot = 0) {
  return Array.from({ length: 5 }, (_, pI) => {
    const lA = ((pI * 72 + pRot) * Math.PI) / 180
    return { cx: +(pX + Math.cos(lA) * pR * 0.62).toFixed(2), cy: +(pY + Math.sin(lA) * pR * 0.62).toFixed(2), r: +(pR * 0.5).toFixed(2) }
  })
}
const lFleurs = [
  { x: 6, y: 6, r: 3, rot: 10 }, { x: 18, y: 9.5, r: 2.3, rot: 40 }, { x: 10.5, y: 18.5, r: 2.6, rot: 70 }, { x: 22, y: 21, r: 1.7, rot: 0 },
]
const lFeuille = 'M0 0C1.1-1.3 2.9-1.4 4.2 0C2.9 1.3 1.1 1.3 0 0Z'
const lCitron = 'M-6.9 0c0-3.2 3.1-5.1 6.4-5.1 3 0 5.5 1.5 6.3 3.9L7.4 0 5.8 1.2c-.8 2.4-3.3 3.9-6.3 3.9C-3.8 5.1-6.9 3.2-6.9 0Z'
</script>

<template>
  <!-- Feuillage : brins au trait -->
  <pattern v-if="motif === 'feuillage'" :id="id" width="22" height="22" patternUnits="userSpaceOnUse" :patternTransform="lT">
    <rect width="22" height="22" :fill="fond" />
    <g fill="none" :stroke="encre" stroke-width="0.45" stroke-linecap="round">
      <path d="M3 9c2-2 4-3 7-3M5.2 7.6c-.2-1.6.6-2.6 1.8-3-.1 1.4-.7 2.4-1.8 3zM7.6 6.6c.5-1.4 1.6-2 2.9-1.9-.5 1.2-1.4 1.9-2.9 1.9zM5.6 8.1c1.3.6 1.8 1.6 1.6 2.8-1.2-.4-1.8-1.4-1.6-2.8z" />
      <path d="M13 20c2-2 4-3 7-3M15.2 18.6c-.2-1.6.6-2.6 1.8-3-.1 1.4-.7 2.4-1.8 3zM17.6 17.6c.5-1.4 1.6-2 2.9-1.9-.5 1.2-1.4 1.9-2.9 1.9zM15.6 19.1c1.3.6 1.8 1.6 1.6 2.8-1.2-.4-1.8-1.4-1.6-2.8z" />
    </g>
  </pattern>

  <!-- Liberty : fleurettes serrées, feuilles et boutons -->
  <pattern v-else-if="motif === 'liberty'" :id="id" width="24" height="24" patternUnits="userSpaceOnUse" :patternTransform="lT">
    <rect width="24" height="24" :fill="fond" />
    <g :fill="lSecond">
      <path :d="lFeuille" transform="translate(8.4 7.4) rotate(30)" /><path :d="lFeuille" transform="translate(3.6 7.6) rotate(150)" />
      <path :d="lFeuille" transform="translate(19.6 11.4) rotate(70)" /><path :d="lFeuille" transform="translate(12.4 20.4) rotate(-20)" />
      <path :d="lFeuille" transform="translate(9 19.6) rotate(200)" /><path :d="lFeuille" transform="translate(22.6 22.6) rotate(110)" />
      <path :d="lFeuille" transform="translate(15 3) rotate(250)" />
    </g>
    <g v-for="(lF, lI) in lFleurs" :key="lI">
      <circle v-for="(lP, lJ) in fleur(lF.x, lF.y, lF.r, lF.rot)" :key="lJ" :cx="lP.cx" :cy="lP.cy" :r="lP.r" :fill="lI % 2 ? lSecond : encre" />
      <circle :cx="lF.x" :cy="lF.y" :r="lF.r * 0.24" :fill="fond" />
    </g>
    <g :fill="encre"><circle cx="14" cy="14" r="0.7" /><circle cx="2" cy="16" r="0.6" /><circle cx="20" cy="3" r="0.6" /><circle cx="15.5" cy="15.2" r="0.45" /></g>
  </pattern>

  <!-- Citrons -->
  <pattern v-else-if="motif === 'citrons'" :id="id" width="32" height="32" patternUnits="userSpaceOnUse" :patternTransform="lT">
    <rect width="32" height="32" :fill="fond" />
    <g v-for="(lC, lI) in [{ x: 10, y: 10, r: -28, s: 1 }, { x: 25, y: 25, r: 152, s: 0.86 }]" :key="lI" :transform="`translate(${lC.x} ${lC.y}) rotate(${lC.r}) scale(${lC.s})`">
      <path d="M5.6-1.6C8-4.6 12-5.4 15-4.2 12.6-1.2 8.8-.8 5.6-1.6Z" :fill="encre" /><path d="M6-1.7 14-4" fill="none" :stroke="fond" stroke-width="0.3" opacity="0.6" />
      <path d="M5.4-2C6.4-6 9.6-8.6 13-8.6c-1 3.6-4.2 5.8-7.6 6.6Z" :fill="lSecond" />
      <path :d="lCitron" fill="#e5c453" :stroke="lTrait" stroke-width="0.35" />
      <path d="M-4.6-2.2c1.2-1.4 3-2 4.6-1.9" fill="none" stroke="#fbf1c8" stroke-width="0.9" stroke-linecap="round" opacity="0.8" />
      <g fill="#c9a43c" opacity="0.55"><circle cx="1.6" cy="1.8" r="0.25" /><circle cx="-1.8" cy="2.6" r="0.25" /><circle cx="3.4" cy="-0.4" r="0.25" /></g>
    </g>
    <g :fill="encre" opacity="0.8"><circle cx="26" cy="7" r="0.9" /><circle cx="27.6" cy="5.8" r="0.7" /><circle cx="5" cy="26" r="0.8" /></g>
  </pattern>

  <!-- Mirabelles de Lorraine : petites prunes dorées, ovales, rosies au soleil -->
  <pattern v-else-if="motif === 'mirabelles'" :id="id" width="28" height="28" patternUnits="userSpaceOnUse" :patternTransform="lT">
    <rect width="28" height="28" :fill="fond" />
    <g v-for="(lG, lI) in [{ x: 3, y: 4, s: 1, r: -8 }, { x: 16, y: 16, s: 0.86, r: 32 }]" :key="lI" :transform="`translate(${lG.x} ${lG.y}) rotate(${lG.r}) scale(${lG.s})`">
      <path d="M2 2.6C4.6.2 8.8-.4 11.4 1.2 8.8 3.4 4.8 3.8 2 2.6Z" :fill="encre" /><path d="M2.4 2.5 10.6 1.3" :stroke="fond" stroke-width="0.25" opacity="0.6" />
      <path d="M5.4 3.2C6.6-.6 10-2.6 13.4-2c-1.2 3.2-4.4 5-8 5.2Z" :fill="lSecond" />
      <path d="M5.2 3.4c-.2 1.4-.6 2.4-1.4 3.4M5.2 3.4c.8 1.2 1.8 2 3 2.4" fill="none" :stroke="lTrait" stroke-width="0.35" stroke-linecap="round" />
      <g v-for="(lF, lJ) in [{ x: 3.4, y: 9, rx: 2.5, ry: 2.8 }, { x: 8.8, y: 8.2, rx: 2.4, ry: 2.7 }]" :key="lJ">
        <ellipse :cx="lF.x" :cy="lF.y" :rx="lF.rx" :ry="lF.ry" fill="#eabd4c" :stroke="lTrait" stroke-width="0.22" />
        <ellipse :cx="lF.x + 0.9" :cy="lF.y + 0.9" :rx="lF.rx * 0.55" :ry="lF.ry * 0.5" fill="#dc8f3f" opacity="0.45" />
        <path :d="`M${lF.x} ${lF.y - lF.ry + 0.4}c-.5 1.4-.5 3 0 4.4`" fill="none" stroke="#c99433" stroke-width="0.25" opacity="0.7" />
        <circle :cx="lF.x - 0.9" :cy="lF.y - 1" r="0.55" fill="#fcefc2" opacity="0.9" />
      </g>
    </g>
  </pattern>

  <!-- Olivier -->
  <pattern v-else-if="motif === 'olivier'" :id="id" width="30" height="30" patternUnits="userSpaceOnUse" :patternTransform="lT">
    <rect width="30" height="30" :fill="fond" />
    <g v-for="(lR, lI) in lOlivier" :key="lI">
      <path :d="lR.tige" fill="none" :stroke="encre" stroke-width="0.4" />
      <path v-for="(lF, lJ) in lR.feuilles" :key="lJ" :d="lF.d" :transform="lF.transform" :fill="lJ % 3 ? encre : lSecond" />
    </g>
    <g fill="#56553b"><ellipse cx="10.6" cy="17.6" rx="1.3" ry="1.7" transform="rotate(-30 10.6 17.6)" /><ellipse cx="14.4" cy="13.4" rx="1.2" ry="1.6" transform="rotate(20 14.4 13.4)" /><ellipse cx="23.6" cy="25.8" rx="1.2" ry="1.6" /></g>
    <g fill="#fff" opacity="0.4"><circle cx="10.2" cy="17" r="0.35" /><circle cx="14" cy="12.8" r="0.32" /></g>
  </pattern>

  <!-- Toile de Jouy au trait : oiseau sur sa branche, urne fleurie -->
  <pattern v-else-if="motif === 'jouy'" :id="id" width="52" height="52" patternUnits="userSpaceOnUse" :patternTransform="lT">
    <rect width="52" height="52" :fill="fond" />
    <g fill="none" :stroke="encre" stroke-width="0.48" stroke-linecap="round" stroke-linejoin="round">
      <!-- branche + feuillage -->
      <g v-for="(lR, lI) in lJouy" :key="lI"><path :d="lR.tige" /><g v-for="(lF, lJ) in lR.feuilles" :key="lJ" :transform="lF.transform"><path :d="lF.d" /><path :d="lF.nervure" stroke-width="0.28" /></g></g>
      <!-- oiseau posé -->
      <path d="M12.4 22.6c-.8-3 .6-5.8 3.4-6.9 1.6-.6 3.1-.4 4.2.4l2.4-.5-1.6 1.6c.6 2.8-.6 5.4-3.4 6.4-1.9.7-3.8.4-5-.3Z" />
      <path d="M12.4 22.6 7 24.8l1.4-1.4-2.2-.1 5.8-1.6" />
      <path d="M14.4 20.4c1.8-.6 3.6-.2 4.8 1M14.8 21.8c1.4-.3 2.6 0 3.6.8M15.2 23.1c1-.1 1.8.1 2.6.6" stroke-width="0.3" />
      <circle cx="20.2" cy="17.2" r="0.35" :fill="encre" stroke="none" />
      <path d="M16.8 23.9l-.6 2.2M18.4 23.6l.1 2.3" stroke-width="0.32" />
      <!-- urne fleurie -->
      <g transform="translate(-8 -9)">
      <path d="M40.6 58.4h10.8M41.6 58.4c.4-1.4 1-2.2 2.2-2.8-3.2-1.8-4.4-5.4-3.4-9.2h11.2c1 3.8-.2 7.4-3.4 9.2 1.2.6 1.8 1.4 2.2 2.8" />
      <path d="M40.2 46.4h11.6M40.6 47.8c-1.6-.2-2.6.8-2.2 2.2.3 1 1.3 1.2 2.1.9M51.4 47.8c1.6-.2 2.6.8 2.2 2.2-.3 1-1.3 1.2-2.1.9" />
      <path d="M42.2 49.4c-.2 2 .4 3.8 1.6 5M43.4 49c-.1 1.8.3 3.4 1.3 4.6M44.6 48.8c0 1.5.3 2.8 1 3.8" stroke-width="0.28" />
      <circle cx="46" cy="41.6" r="2.4" /><circle cx="46" cy="41.6" r="1" /><path d="M46 39.2c-.6-1-.4-2 .4-2.6M43.8 41c-1-.2-1.8-1-1.8-2.1M48.2 41c1-.2 1.8-1 1.8-2.1" stroke-width="0.3" />
      <circle cx="41.2" cy="43.4" r="1.5" /><circle cx="51" cy="43" r="1.6" /><circle cx="51" cy="43" r="0.5" />
      <path d="M41.8 45.6c-.6-2.6-2.4-4.4-4.8-5M50.4 45.4c.8-2.4 2.6-4 5-4.4M44 46c-.4-2.4.2-4 1.4-5.2M38 40.8c.8-1.2 2-1.6 3.2-1.2M54.6 40.6c-.6-1.2-1.8-1.8-3-1.6" />
      </g>
      <!-- fleurettes isolées -->
      <g transform="translate(34 8)"><circle r="1.2" /><path d="M0-1.2v-1.6M1.2 0h1.6M0 1.2v1.6M-1.2 0h-1.6" stroke-width="0.32" /></g>
      <g transform="translate(18 42)"><circle r="1" /><path d="M0-1v-1.4M1 0h1.4M0 1v1.4M-1 0h-1.4" stroke-width="0.3" /></g>
      <g transform="translate(46 22)"><circle r="0.8" /><path d="M0-.8v-1.2M.8 0h1.2M0 .8v1.2M-.8 0h-1.2" stroke-width="0.28" /></g>
      <path d="M8 30.5c3-.6 6-.6 9 0M10 32.2c2.2-.4 4.4-.4 6.6 0" stroke-width="0.3" />
    </g>
  </pattern>

  <!-- Art déco : éventails rayonnants -->
  <pattern v-else-if="motif === 'deco'" :id="id" width="18" height="10" patternUnits="userSpaceOnUse" :patternTransform="lT">
    <rect width="18" height="10" :fill="fond" />
    <g v-for="(lE, lI) in lEventails" :key="lI">
      <path :d="`${arc(lE[0], lE[1], 9)}Z`" :fill="fond" />
      <path :d="`${arc(lE[0], lE[1], 9)}${arc(lE[0], lE[1], 6.8)}${arc(lE[0], lE[1], 4.3)}`" fill="none" :stroke="encre" stroke-width="0.45" />
      <path :d="rayons(lE[0], lE[1])" fill="none" :stroke="encre" stroke-width="0.35" />
      <circle :cx="lE[0]" :cy="lE[1] - 2" r="0.6" :fill="encre" />
    </g>
  </pattern>

  <!-- Écailles -->
  <pattern v-else-if="motif === 'ecailles'" :id="id" width="10" height="7" patternUnits="userSpaceOnUse" :patternTransform="lT">
    <rect width="10" height="7" :fill="fond" />
    <g v-for="(lE, lI) in lEcailles" :key="lI">
      <path :d="`${arc(lE[0], lE[1], 5)}Z`" :fill="lI % 2 ? fond : lPale" />
      <path :d="`${arc(lE[0], lE[1], 5)}${arc(lE[0], lE[1], 3)}`" fill="none" :stroke="encre" stroke-width="0.35" />
    </g>
  </pattern>

  <!-- Carreaux de ciment -->
  <pattern v-else-if="motif === 'ciment'" :id="id" width="24" height="24" patternUnits="userSpaceOnUse" :patternTransform="lT">
    <rect width="24" height="24" :fill="fond" />
    <g :fill="encre"><circle cx="0" cy="0" r="5.4" /><circle cx="24" cy="0" r="5.4" /><circle cx="0" cy="24" r="5.4" /><circle cx="24" cy="24" r="5.4" /></g>
    <g :fill="fond"><circle cx="0" cy="0" r="3" /><circle cx="24" cy="0" r="3" /><circle cx="0" cy="24" r="3" /><circle cx="24" cy="24" r="3" /></g>
    <g :fill="lSecond"><ellipse v-for="lK in 4" :key="lK" cx="12" cy="6.6" rx="2.3" ry="4.4" :transform="`rotate(${lK * 90 + 45} 12 12)`" /></g>
    <g :fill="encre"><ellipse v-for="lK in 4" :key="lK" cx="12" cy="7.4" rx="1.3" ry="3" :transform="`rotate(${lK * 90} 12 12)`" /></g>
    <path d="M12 10.2 13.8 12 12 13.8 10.2 12Z" :fill="fond" />
    <path d="M12 0v1.6M12 22.4V24M0 12h1.6M22.4 12H24" :stroke="encre" stroke-width="0.6" />
    <rect x="0.5" y="0.5" width="23" height="23" fill="none" :stroke="lPale" stroke-width="0.4" />
  </pattern>

  <!-- Papier marbré « à la florentine » (carta marmorizzata) : bandes ondulées peignées -->
  <pattern v-else-if="motif === 'marbre'" :id="id" width="120" height="64" patternUnits="userSpaceOnUse" :patternTransform="lT">
    <rect width="120" height="64" :fill="fond" />
    <path v-for="(lB, lI) in lMarbre" :key="lI" :d="lB.d" :fill="lB.c" :opacity="lB.o" />
    <path v-for="(lV, lI) in lVeines" :key="`v${lI}`" :d="lV" fill="none" :stroke="lTrait" stroke-width="0.3" opacity="0.5" />
  </pattern>

  <!-- Pois -->
  <pattern v-else-if="motif === 'pois'" :id="id" width="10" height="10" patternUnits="userSpaceOnUse" :patternTransform="lT">
    <rect width="10" height="10" :fill="fond" />
    <circle cx="2.5" cy="2.5" r="1.25" :fill="encre" /><circle cx="7.5" cy="7.5" r="1.25" :fill="encre" />
  </pattern>

  <!-- Chevrons -->
  <pattern v-else-if="motif === 'chevrons'" :id="id" width="12" height="8" patternUnits="userSpaceOnUse" :patternTransform="lT">
    <rect width="12" height="8" :fill="fond" />
    <path d="M0 6 6 2l6 4M0 8.6l6-4 6 4M0-2.4l6-4 6 4" fill="none" :stroke="encre" stroke-width="0.9" />
  </pattern>

  <!-- Rayure tissu (bayadère fine) -->
  <pattern v-else-if="motif === 'rayures'" :id="id" width="10" height="10" patternUnits="userSpaceOnUse" :patternTransform="lT">
    <rect width="10" height="10" :fill="fond" />
    <rect x="1" width="2.4" height="10" :fill="encre" />
    <path d="M5.6 0v10M6.9 0v10" :stroke="encre" stroke-width="0.32" />
  </pattern>

  <!-- Vichy -->
  <pattern v-else-if="motif === 'vichy'" :id="id" width="8" height="8" patternUnits="userSpaceOnUse" :patternTransform="lT">
    <rect width="8" height="8" :fill="fond" />
    <rect width="4" height="8" :fill="encre" opacity="0.3" /><rect width="8" height="4" :fill="encre" opacity="0.3" />
  </pattern>

  <!-- Semis de fleurettes -->
  <pattern v-else-if="motif === 'semis'" :id="id" width="14" height="14" patternUnits="userSpaceOnUse" :patternTransform="lT">
    <rect width="14" height="14" :fill="fond" />
    <g :fill="encre">
      <circle cx="3.5" cy="2.6" r="0.6" /><circle cx="4.4" cy="3.5" r="0.6" /><circle cx="3.5" cy="4.4" r="0.6" /><circle cx="2.6" cy="3.5" r="0.6" />
      <circle cx="10.5" cy="10.5" r="0.7" />
    </g>
    <circle cx="3.5" cy="3.5" r="0.35" :fill="lSecond" />
  </pattern>

  <!-- Quadrillé -->
  <pattern v-else-if="motif === 'quadrille'" :id="id" width="7" height="7" patternUnits="userSpaceOnUse" :patternTransform="lT">
    <rect width="7" height="7" :fill="fond" /><path d="M0 .25h7M.25 0v7" :stroke="encre" stroke-width="0.3" opacity="0.75" />
  </pattern>

  <!-- Image téléversée -->
  <pattern v-else-if="motif === 'image' && image" :id="id" :width="cadre[0]" :height="cadre[1]" patternUnits="userSpaceOnUse">
    <rect :width="cadre[0]" :height="cadre[1]" :fill="fond" />
    <image :href="image.url" :width="cadre[0]" :height="cadre[1]" preserveAspectRatio="xMidYMid slice" />
  </pattern>

  <!-- Sans doublure : l'intérieur du papier -->
  <pattern v-else :id="id" width="4" height="4" patternUnits="userSpaceOnUse">
    <rect width="4" height="4" :fill="motif === 'image' ? fond : uni" />
  </pattern>
</template>
