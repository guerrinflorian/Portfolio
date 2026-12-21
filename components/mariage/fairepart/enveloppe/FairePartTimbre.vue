<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Timbre-poste illustré, dentelé, avec sa valeur, et son oblitération (cachet rond daté + ondulations)
// qui déborde sur l'enveloppe. Huit vignettes dessinées à la main : Lorraine (mirabelles, Moselle),
// Italie (citrons d'Amalfi, colline toscane), et des classiques (colombes, pivoine, olivier, lavande).
import { FP_TIMBRES, type DessinTimbre } from '~/composables/mariage/useFairePartPage'

const props = withDefaults(defineProps<{
  dessin: DessinTimbre
  valeur?: string
  oblitere?: boolean
  ville?: string
  date?: string          // « 25 · IX · 2027 »
  annee?: string
}>(), { valeur: '2,10 €', oblitere: true, ville: '', date: '', annee: '' })

const lId = useId()
const lInfo = computed(() => FP_TIMBRES.find((pT) => pT.valeur === props.dessin) ?? FP_TIMBRES[0])
const lPays = computed(() => (['citrons', 'toscane'].includes(props.dessin) ? 'POSTE ITALIANE' : 'RÉPUBLIQUE FRANÇAISE'))
// Dentelure : trous réguliers sur les quatre bords
const lTrous = computed(() => {
  const lT: [number, number][] = []
  for (let lX = 2; lX <= 58.1; lX += 4) { lT.push([lX, 0]); lT.push([lX, 74]) }
  for (let lY = 2.6; lY <= 71.5; lY += 4.12) { lT.push([0, lY]); lT.push([60, lY]) }
  return lT
})
const lTexteRond = computed(() => `${(props.ville || 'Moselle').toUpperCase()} ✶ ${props.ville ? 'MOSELLE' : 'FRANCE'} ✶ `)

const lOlivier = computed(() => tracerRameau({ points: [[4, 46], [14, 36], [26, 24], [46, 8]], feuilles: 9, longueur: 9.5, largeur: 0.22, ouverture: 36, graine: 31, nervures: true }))
const lMirabellier = computed(() => tracerRameau({ points: [[-2, 13], [12, 8], [26, 6], [52, 9]], feuilles: 6, longueur: 9, largeur: 0.38, ouverture: 50, graine: 17, nervures: true }))
const lCitronnier = computed(() => tracerRameau({ points: [[-2, 4], [14, 8], [30, 6], [53, 2]], feuilles: 6, longueur: 10, largeur: 0.36, ouverture: 55, graine: 8, nervures: true }))
const lRameauColombe = computed(() => tracerRameau({ points: [[21, 28.5], [24, 27.5], [27.5, 27], [31, 26]], feuilles: 4, longueur: 3.4, largeur: 0.3, ouverture: 40, graine: 3, nervures: false }))
</script>

<template>
  <svg class="fp-timbre" viewBox="0 0 60 74" role="img" :aria-label="`Timbre : ${lInfo.legende}`">
    <defs>
      <mask :id="`${lId}-d`">
        <rect x="-1" y="-1" width="62" height="76" fill="#fff" />
        <circle v-for="(lP, lI) in lTrous" :key="lI" :cx="lP[0]" :cy="lP[1]" r="1.45" fill="#000" />
      </mask>
      <clipPath :id="`${lId}-v`"><rect x="5" y="5" width="50" height="52" /></clipPath>
      <filter :id="`${lId}-e`" x="-30%" y="-30%" width="160%" height="160%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="0.9" xChannelSelector="R" yChannelSelector="G" result="d" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.75" result="m" />
        <feComposite in="d" in2="m" operator="in" />
      </filter>
      <path :id="`${lId}-c`" d="M-21 41a14 14 0 1 1 28 0a14 14 0 1 1-28 0" />
    </defs>

    <!-- papier du timbre -->
    <g :mask="`url(#${lId}-d)`">
      <rect x="0.6" y="1" width="60" height="74" fill="#2b1d12" opacity="0.14" />
      <rect width="60" height="74" fill="#fbf8f1" />
    </g>

    <!-- vignette -->
    <g :clip-path="`url(#${lId}-v)`">
      <g transform="translate(5 5)">
        <template v-if="dessin === 'mirabelles'">
          <rect width="50" height="52" fill="#efe3c3" />
          <circle cx="38" cy="40" r="17" fill="#e9d8ad" />
          <path :d="lMirabellier.tige" fill="none" stroke="#6b4a33" stroke-width="1.5" stroke-linecap="round" />
          <g v-for="(lF, lI) in lMirabellier.feuilles" :key="lI" :transform="lF.transform"><path :d="lF.d" :fill="lI % 2 ? '#7d8a55' : '#909b63'" stroke="#4a5233" stroke-width="0.35" /><path :d="lF.nervure" fill="none" stroke="#4a5233" stroke-width="0.3" /></g>
          <path d="M20 7.6c-.6 6 .6 12 2.4 17M24 7.4c1.6 5.4 4.8 10 8.4 13.2M17.6 8.4c-2.2 4.8-3 10-2.6 15" fill="none" stroke="#5d432f" stroke-width="0.6" />
          <g v-for="(lM, lI) in [{ x: 22.6, y: 28.6, r: 6.2 }, { x: 33.4, y: 24.4, r: 5.6 }, { x: 14.6, y: 26.6, r: 5.3 }, { x: 27.6, y: 37.6, r: 5.8 }, { x: 18.6, y: 36.4, r: 4.8 }]" :key="`m${lI}`">
            <circle :cx="lM.x" :cy="lM.y" :r="lM.r" fill="#e2a83a" stroke="#7a5320" stroke-width="0.45" />
            <path :d="`M${lM.x + lM.r * 0.1} ${lM.y + lM.r}a${lM.r} ${lM.r} 0 0 0 ${lM.r * 0.85} -${lM.r * 1.25}a${lM.r * 0.8} ${lM.r * 0.8} 0 0 1 -${lM.r * 0.95} ${lM.r * 1.25}Z`" fill="#cf7b34" opacity="0.55" />
            <circle :cx="lM.x - lM.r * 0.4" :cy="lM.y - lM.r * 0.38" :r="lM.r * 0.24" fill="#f9e7b3" />
          </g>
        </template>

        <template v-else-if="dessin === 'citrons'">
          <rect width="50" height="52" fill="#e3ebe7" />
          <path d="M0 40h50v12H0z" fill="#b9cfcf" /><path d="M3 43.5h7M14 46h10M30 43.2h12M6 49h9M33 48.6h8" stroke="#eef4f2" stroke-width="0.6" stroke-linecap="round" />
          <path :d="lCitronnier.tige" fill="none" stroke="#5d4634" stroke-width="1.3" stroke-linecap="round" />
          <g v-for="(lF, lI) in lCitronnier.feuilles" :key="lI" :transform="lF.transform"><path :d="lF.d" :fill="lI % 2 ? '#4f6b3a' : '#617c45'" stroke="#2f4224" stroke-width="0.35" /><path :d="lF.nervure" fill="none" stroke="#c5d3a6" stroke-width="0.35" /></g>
          <path d="M17 7c.4 4 .2 7-.6 9.4M34.6 5.6c.2 5 1 9.6 2.6 13" fill="none" stroke="#5d4634" stroke-width="0.7" />
          <g v-for="(lC, lI) in [{ x: 16.2, y: 26, r: 82, s: 1.55 }, { x: 37.4, y: 29, r: 96, s: 1.7 }]" :key="`c${lI}`" :transform="`translate(${lC.x} ${lC.y}) rotate(${lC.r}) scale(${lC.s})`">
            <path d="M-6.9 0c0-3.2 3.1-5.1 6.4-5.1 3 0 5.5 1.5 6.3 3.9L7.4 0 5.8 1.2c-.8 2.4-3.3 3.9-6.3 3.9C-3.8 5.1-6.9 3.2-6.9 0Z" fill="#ecc84a" stroke="#8b6a22" stroke-width="0.3" />
            <path d="M-3 3.2c2.4 1 5.4.8 7.4-.6" fill="none" stroke="#d1a937" stroke-width="1.3" stroke-linecap="round" opacity="0.7" />
            <path d="M-4.6-2.3c1.2-1.3 3-1.9 4.6-1.8" fill="none" stroke="#fbf0c4" stroke-width="0.8" stroke-linecap="round" />
          </g>
          <g transform="translate(27 12)"><circle v-for="lK in 5" :key="lK" :cx="2.1 * Math.cos(lK * 1.2566)" :cy="2.1 * Math.sin(lK * 1.2566)" r="1.5" fill="#fbf8f1" stroke="#9aa08a" stroke-width="0.25" /><circle r="0.8" fill="#e6c44d" /></g>
        </template>

        <template v-else-if="dessin === 'toscane'">
          <rect width="50" height="52" fill="#f1e1c0" />
          <circle cx="36" cy="13" r="6" fill="#e9b65b" />
          <path d="M0 28c8-5 15-6 22-3s14 1 20-3 8-2 8-2v32H0Z" fill="#cdb47c" />
          <path d="M0 35c10-4 18-3 26 0s16 2 24-2v21H0Z" fill="#a9a361" />
          <path d="M0 42c9-3 20-3 30 1s16 2 20 0v11H0Z" fill="#8b8d4e" />
          <path d="M4 47c6-1 12-1 18 1M26 48c6-1 12-2 20-1M8 50.5c8-1 14-.5 22 .6" fill="none" stroke="#6d7038" stroke-width="0.5" stroke-linecap="round" />
          <g fill="#e9d4ac" stroke="#6f5a42" stroke-width="0.35"><path d="M27 29.5h8v5h-8z" /><path d="M35 31h4v3.5h-4z" /></g>
          <path d="M26.4 29.8l4.6-2.6 4.6 2.6M35 31.2l2-1.4 2 1.4" fill="#b2603f" stroke="#6f5a42" stroke-width="0.35" />
          <g fill="#3f5236" stroke="#26331f" stroke-width="0.35">
            <path d="M10.6 44c-1.6-6-1.4-14 .6-22 2 8 2.2 16 .6 22Z" /><path d="M15.4 45.5c-1.4-5-1.2-11.6.5-18 1.7 6.4 1.9 13 .5 18Z" />
            <path d="M42.6 41c-1.3-4.6-1.1-10.6.5-16.4 1.6 5.8 1.8 11.8.5 16.4Z" /><path d="M46 41.6c-1-3.6-.9-8.4.4-13 1.3 4.6 1.4 9.4.4 13Z" />
          </g>
          <path d="M7 31.5c3.4-.6 6-.4 8 .4" fill="none" stroke="#b39b62" stroke-width="0.4" />
        </template>

        <template v-else-if="dessin === 'moselle'">
          <rect width="50" height="52" fill="#e8e8de" />
          <path d="M0 24c7-6 14-9 22-8 9 1 14 7 28 5v31H0Z" fill="#b5b383" />
          <g stroke="#6f7a45" stroke-width="0.45" stroke-dasharray="1.1 0.9" opacity="0.85">
            <path d="M2 27c6-4 12-6 18-6M3 30.5c7-4.4 14-6.6 21-6.4M5 34c7-4.2 15-6 23-5.6M30 24c6 1.6 12 1.8 20 .6M30 28c6 1.4 12 1.6 20 .4" />
          </g>
          <path d="M0 38c10-3 18 1 26 2s16-4 24-3v15H0Z" fill="#9cb4ba" />
          <path d="M4 41.5h9M18 43.6h12M34 41h10M8 47h8M26 48h14" stroke="#e5eef0" stroke-width="0.55" stroke-linecap="round" />
          <path d="M0 46c8-1 14 1 22 3s18 0 28-1v4H0Z" fill="#8d9a5e" />
          <g stroke="#5d4c3c" stroke-width="0.35">
            <path d="M34 22.6h7v6h-7z" fill="#e2d2b2" /><path d="M36.2 22.6v-4.8h2.6v4.8" fill="#e2d2b2" /><path d="M35.8 17.9 37.5 12l1.7 5.9Z" fill="#6b5b4b" />
            <path d="M33.4 22.8l4.1-2.4 4.1 2.4" fill="#8d6c55" /><path d="M37.5 10.2v1.8M36.9 10.9h1.2" fill="none" />
          </g>
          <g fill="#5f6c41" stroke="#3e4a2a" stroke-width="0.3"><circle cx="9" cy="21" r="3" /><circle cx="12.4" cy="20" r="2.4" /><circle cx="45" cy="19" r="2.6" /></g>
          <path d="M7 12c2-.6 3.4-.4 4.6.4M13 9.6c1.4-.4 2.4-.2 3.2.4" fill="none" stroke="#75614f" stroke-width="0.45" stroke-linecap="round" />
        </template>

        <template v-else-if="dessin === 'colombes'">
          <rect width="50" height="52" fill="#f0dcd2" />
          <circle cx="25" cy="26" r="18" fill="#f6e8e0" />
          <g fill="#fbf8f2" stroke="#6b5a50" stroke-width="0.5" stroke-linejoin="round">
            <!-- colombe gauche -->
            <path d="M21 27.6c-2.6-.4-6-1.8-8.6-4.2-1.6 1.6-4 2.2-7 2 2-1.6 3.4-3.6 4-6-2.4-1.4-3.2-4-2.6-6.6 3.4 2.8 7.4 4.4 11.6 4.8 1.4-1.8 3.6-2.4 5.4-1.4l2.4 1.8-2.2.6c.2 3.8-1 7.2-3 9Z" />
            <path d="M9.4 17.4c2.8 2.6 6.4 4.4 10 5M10.4 20.6c2.4 1.4 5 2.2 7.6 2.6" fill="none" stroke-width="0.35" />
            <!-- colombe droite -->
            <path d="M29 27.6c2.6-.4 6-1.8 8.6-4.2 1.6 1.6 4 2.2 7 2-2-1.6-3.4-3.6-4-6 2.4-1.4 3.2-4 2.6-6.6-3.4 2.8-7.4 4.4-11.6 4.8-1.4-1.8-3.6-2.4-5.4-1.4l-2.4 1.8 2.2.6c-.2 3.8 1 7.2 3 9Z" />
            <path d="M40.6 17.4c-2.8 2.6-6.4 4.4-10 5M39.6 20.6c-2.4 1.4-5 2.2-7.6 2.6" fill="none" stroke-width="0.35" />
          </g>
          <g fill="#6b5a50"><circle cx="22" cy="15.6" r="0.45" /><circle cx="28" cy="15.6" r="0.45" /></g>
          <path d="M23.8 16.7l1.2.5 1.2-.5" fill="#d9a46a" stroke="#8b6a44" stroke-width="0.25" />
          <path :d="lRameauColombe.tige" fill="none" stroke="#5f6c41" stroke-width="0.5" transform="translate(-1 -10)" />
          <path v-for="(lF, lI) in lRameauColombe.feuilles" :key="lI" :d="lF.d" :transform="`translate(-1 -10) ${lF.transform}`" fill="#7d8a55" />
          <path d="M14 40c3.6 3 7.4 4.4 11 4.4S32.4 43 36 40" fill="none" stroke="#c99a92" stroke-width="0.6" stroke-dasharray="0.8 1.2" />
        </template>

        <template v-else-if="dessin === 'pivoine'">
          <rect width="50" height="52" fill="#e3e8d8" />
          <g fill="#6f8257" stroke="#45543a" stroke-width="0.35">
            <path d="M24 34c-6 2-12 8-13 15 5-3 10-7 13-15Z" /><path d="M27 35c5 1 11 6 12.6 12.6-5.4-2.2-10-6-12.6-12.6Z" />
            <path d="M24.6 35c-2.6 5-2.4 11 .4 17" fill="none" stroke="#45543a" stroke-width="0.9" />
          </g>
          <g stroke="#9b5a5e" stroke-width="0.4">
            <path d="M12 24c-1-7 4-13 13-13s14 6 13 13c-1 6-6 10-13 10s-12-4-13-10Z" fill="#dc9a9c" />
            <path d="M15 22c0-5 4-9 10-9s10 4 10 9-4 8-10 8-10-3-10-8Z" fill="#e8b0b0" />
            <path d="M18 21c1-4 4-6 7-6s6 2 7 6c-1 3-4 5-7 5s-6-2-7-5Z" fill="#f2c9c5" />
            <path d="M21 20.6c1-2.2 2.4-3.2 4-3.2s3 1 4 3.2c-1 1.4-2.4 2.2-4 2.2s-3-.8-4-2.2Z" fill="#e9a8a9" />
            <path d="M12.5 26c3 2 6 3 9 3M37.5 26c-3 2-6 3-9 3M16 15c2 1 3 2.6 3.6 4.4M34 15c-2 1-3 2.6-3.6 4.4" fill="none" />
          </g>
          <g fill="#e2b06a"><circle cx="24" cy="19.6" r="0.6" /><circle cx="26" cy="19.2" r="0.6" /><circle cx="25.2" cy="21" r="0.6" /></g>
          <g transform="translate(40 10) rotate(20)"><path d="M0 0c-2.4-1-2.8-4.4 0-6.4 2.8 2 2.4 5.4 0 6.4Z" fill="#dc9a9c" stroke="#9b5a5e" stroke-width="0.35" /><path d="M0 0v6" stroke="#45543a" stroke-width="0.6" /></g>
        </template>

        <template v-else-if="dessin === 'olivier'">
          <rect width="50" height="52" fill="#efe7d3" />
          <circle cx="14" cy="38" r="12" fill="#e5dcc1" />
          <path :d="lOlivier.tige" fill="none" stroke="#6a5a45" stroke-width="1" stroke-linecap="round" />
          <g v-for="(lF, lI) in lOlivier.feuilles" :key="lI" :transform="lF.transform"><path :d="lF.d" :fill="lI % 3 === 0 ? '#a3aa8a' : '#76805d'" stroke="#4b533b" stroke-width="0.3" /><path :d="lF.nervure" fill="none" stroke="#cfd3bd" stroke-width="0.3" /></g>
          <g stroke="#2f2c22" stroke-width="0.35">
            <ellipse cx="20" cy="33" rx="2.6" ry="3.4" transform="rotate(-25 20 33)" fill="#4b4636" />
            <ellipse cx="27.6" cy="27.2" rx="2.4" ry="3.2" transform="rotate(15 27.6 27.2)" fill="#6d6a3a" />
            <ellipse cx="33.8" cy="21.6" rx="2.2" ry="3" transform="rotate(-10 33.8 21.6)" fill="#4b4636" />
          </g>
          <g fill="#fff" opacity="0.45"><circle cx="19.2" cy="31.8" r="0.6" /><circle cx="26.9" cy="26" r="0.55" /><circle cx="33.1" cy="20.5" r="0.5" /></g>
        </template>

        <template v-else-if="dessin === 'lavande'">
          <rect width="50" height="52" fill="#e9e4ec" />
          <g v-for="(lB, lI) in [{ x: 17, a: -14, h: 34 }, { x: 22, a: -5, h: 38 }, { x: 26, a: 4, h: 36 }, { x: 30, a: 12, h: 33 }, { x: 34, a: 20, h: 29 }]" :key="lI" :transform="`translate(25 50) rotate(${lB.a})`">
            <path :d="`M0 0V-${lB.h}`" stroke="#7d8a62" stroke-width="0.7" />
            <g v-for="lK in 7" :key="lK"><ellipse :cx="-1" :cy="-lB.h + 1.6 + lK * 2.1" rx="1.1" ry="1.5" :fill="lK % 2 ? '#8f7bb3' : '#a896c6'" transform="rotate(-20)" /><ellipse :cx="1" :cy="-lB.h + 2.6 + lK * 2.1" rx="1.1" ry="1.5" :fill="lK % 2 ? '#a896c6' : '#7f6aa4'" transform="rotate(20)" /></g>
          </g>
          <path d="M18.6 40.6c4.4 1.6 8.4 1.6 12.8 0l-.6 3.2c-3.8 1.2-7.8 1.2-11.6 0Z" fill="#d8c6a4" stroke="#8a7656" stroke-width="0.3" />
          <path d="M25 42.4c-3 2.6-6 3.6-9 3.2M25 42.4c2.6 2.8 5.4 4 8.6 4" fill="none" stroke="#c9b48c" stroke-width="0.9" stroke-linecap="round" />
        </template>
      </g>
    </g>
    <rect x="5" y="5" width="50" height="52" fill="none" stroke="#3a2c20" stroke-width="0.35" opacity="0.5" />

    <!-- légende et valeur -->
    <text x="5.2" y="63" class="fp-timbre__legende">{{ lInfo.legende }}</text>
    <text x="5.2" y="68.6" class="fp-timbre__pays">{{ lPays }}</text>
    <text x="54.8" y="69.2" text-anchor="end" class="fp-timbre__valeur">{{ valeur }}</text>

    <!-- oblitération : déborde à gauche sur l'enveloppe -->
    <g v-if="oblitere" class="fp-timbre__oblit" :filter="`url(#${lId}-e)`" fill="none" stroke="#2f2b33">
      <circle cx="-7" cy="41" r="17" stroke-width="0.9" />
      <circle cx="-7" cy="41" r="10.2" stroke-width="0.5" />
      <text class="fp-timbre__rond" fill="#2f2b33" stroke="none"><textPath :href="`#${lId}-c`" startOffset="2">{{ lTexteRond }}</textPath></text>
      <text x="-7" y="40.2" text-anchor="middle" class="fp-timbre__jour" fill="#2f2b33" stroke="none">{{ date || '25 · IX' }}</text>
      <text x="-7" y="45.6" text-anchor="middle" class="fp-timbre__jour" fill="#2f2b33" stroke="none">{{ annee || '2027' }}</text>
      <path d="M10 33c4-2.4 8-2.4 12 0s8 2.4 12 0 8-2.4 12 0M10 38c4-2.4 8-2.4 12 0s8 2.4 12 0 8-2.4 12 0M10 43c4-2.4 8-2.4 12 0s8 2.4 12 0 8-2.4 12 0" stroke-width="0.7" />
    </g>
  </svg>
</template>

<style scoped>
.fp-timbre { display: block; width: 100%; height: auto; overflow: visible; }
.fp-timbre__legende { font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 4.6px; fill: #3a2c20; }
.fp-timbre__valeur { font-family: 'Cormorant Garamond', serif; font-weight: 600; font-size: 6.4px; fill: #3a2c20; }
.fp-timbre__pays { font-family: 'Jost', sans-serif; font-size: 2.3px; letter-spacing: 0.22em; fill: #6b5a4a; }
.fp-timbre__oblit { opacity: 0.55; }
.fp-timbre__rond { font-family: 'Jost', sans-serif; font-weight: 500; font-size: 3.3px; letter-spacing: 0.12em; }
.fp-timbre__jour { font-family: 'Jost', sans-serif; font-weight: 500; font-size: 4.2px; letter-spacing: 0.06em; }
</style>
