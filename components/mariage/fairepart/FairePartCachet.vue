<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Cachet de cire. Le relief est calculé par la lumière (filtres d'éclairage SVG) sur trois « hauteurs » :
// la flaque bombée aux bords irréguliers (coulures), le disque pressé par la matrice (en creux),
// puis l'empreinte en relief (monogramme, initiales, cœur, abeille…). Lumière rasante venant du haut à gauche.
// Or et argent : reflets plus francs et plus larges. `moitie` découpe le cachet le long d'une fêlure
// (animation « cachet brisé »). Le rendu est déterministe (graine) : identique à chaque affichage.
import { FP_CIRES_PLUS, melangerTeintes, type EmpreinteCachet, type FormeCachet } from '~/composables/mariage/useFairePartPage'

const props = withDefaults(defineProps<{
  cire?: string
  forme?: FormeCachet
  empreinte?: EmpreinteCachet
  lettres?: [string, string]
  texte?: string                // initiales libres
  graine?: number
  moitie?: 'gauche' | 'droite' | null
  fissure?: boolean             // trace la fêlure (juste avant la cassure)
}>(), { cire: 'brique', forme: 'rond', empreinte: 'monogramme', lettres: () => ['F', 'L'] as [string, string], texte: '', graine: 3, moitie: null, fissure: false })

const lId = useId()
const lRacine = ref<SVGSVGElement | null>(null)

// Le relief des filtres dépend de la taille en pixels réels : on l'ajuste à l'affichage.
const lEchelle = ref(1.6)
let mObs: ResizeObserver | null = null
onMounted(() => {
  if (!lRacine.value || typeof ResizeObserver === 'undefined') return
  mObs = new ResizeObserver(([lE]) => {
    const lPx = lE.contentRect.width * (window.devicePixelRatio || 1)
    if (lPx > 0) lEchelle.value = Math.max(0.5, Math.min(4, lPx / 100))
  })
  mObs.observe(lRacine.value)
})
onBeforeUnmount(() => mObs?.disconnect())

const lCire = computed(() => FP_CIRES_PLUS[props.cire] ?? FP_CIRES_PLUS.brique)
const lMetal = computed(() => !!lCire.value.metal)
const lClaire = computed(() => props.cire === 'ivoire')
const lLumiere = computed(() => ({
  spec: lMetal.value ? 1.05 : (lClaire.value ? 0.35 : 0.62),
  exp: lMetal.value ? 15 : 22,
  hauteur: lMetal.value ? 30 : 42,
  couleur: props.cire === 'or' ? '#fff0c8' : '#ffffff',
  relief: lMetal.value ? 1.25 : 1,
}))
const lOmbre = computed(() => melangerTeintes(lCire.value.cire, '#1d130c', 0.55))

// ── Contour de cire écrasée ──
function alea(pGraine: number) {
  let lA = (pGraine * 9301 + 49297) % 233280
  return () => { lA = (lA * 9301 + 49297) % 233280; return lA / 233280 }
}
function lisser(pPts: [number, number][]): string {
  // Catmull-Rom fermé → Béziers cubiques
  const lN = pPts.length
  let lD = `M${pPts[0][0].toFixed(2)} ${pPts[0][1].toFixed(2)}`
  for (let lI = 0; lI < lN; lI++) {
    const p0 = pPts[(lI - 1 + lN) % lN]; const p1 = pPts[lI]; const p2 = pPts[(lI + 1) % lN]; const p3 = pPts[(lI + 2) % lN]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    lD += `C${c1[0].toFixed(2)} ${c1[1].toFixed(2)} ${c2[0].toFixed(2)} ${c2[1].toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`
  }
  return `${lD}Z`
}
const lContour = computed(() => {
  const lAlea = alea(props.graine)
  const lN = 40
  // trois coulures, placées par la graine
  const lCoulures = [0, 1, 2].map(() => ({ a: lAlea() * Math.PI * 2, l: 2.2 + lAlea() * 4.2, w: 0.16 + lAlea() * 0.16 }))
  const lPts: [number, number][] = []
  let lBruit = 0
  for (let lI = 0; lI < lN; lI++) {
    const lT = (lI / lN) * Math.PI * 2
    lBruit = lBruit * 0.55 + (lAlea() - 0.5) * 2.2
    let lR: number
    if (props.forme === 'fleur') lR = 41.5 + 3.4 * Math.cos(lT * 8 + 0.3) + lBruit * 0.6
    else lR = 43.2 + lBruit
    for (const lC of lCoulures) {
      let lDa = Math.abs(lT - lC.a); if (lDa > Math.PI) lDa = 2 * Math.PI - lDa
      lR += lC.l * Math.exp(-(lDa * lDa) / (2 * lC.w * lC.w))
    }
    const lRx = props.forme === 'ovale' ? lR * 0.8 : lR
    const lRy = props.forme === 'ovale' ? lR * 1.02 : lR
    lPts.push([50 + lRx * Math.cos(lT), 50 + lRy * Math.sin(lT)])
  }
  return lisser(lPts)
})

// Disque pressé par la matrice
const lDisque = computed(() => props.forme === 'ovale' ? { rx: 26.5, ry: 34 } : props.forme === 'fleur' ? { rx: 29, ry: 29 } : { rx: 31, ry: 31 })
const lReduc = computed(() => (props.forme === 'ovale' ? 0.84 : props.forme === 'fleur' ? 0.92 : 1))

// Rameaux de la couronne (feuilles pleines : elles prennent la lumière)
const lCouronne = computed(() => [
  tracerRameau({ points: [[47, 76], [30, 74], [22, 60], [26, 38]], feuilles: 6, longueur: 7.5, largeur: 0.36, ouverture: 38, graine: 5, nervures: false, alternees: false }),
  tracerRameau({ points: [[53, 76], [70, 74], [78, 60], [74, 38]], feuilles: 6, longueur: 7.5, largeur: 0.36, ouverture: 38, graine: 9, nervures: false, alternees: false }),
])
const lInitiales = computed(() => {
  const lT = (props.texte || '').trim().toUpperCase().slice(0, 3)
  return lT || `${props.lettres[0]}${props.lettres[1]}`
})

const mPoints = Array.from({ length: 12 }, (_, pK) => [+(50 + 25.5 * Math.cos((pK * Math.PI) / 6)).toFixed(2), +(50 + 25.5 * Math.sin((pK * Math.PI) / 6)).toFixed(2)])

// Fêlure : ligne brisée verticale, légèrement de biais
const lFelure = computed(() => {
  const lAlea = alea(props.graine + 11)
  const lPts: string[] = []
  for (let lI = 0; lI <= 10; lI++) {
    const lY = -4 + lI * 10.8
    const lX = 50 + (lI % 2 ? 1 : -1) * (2 + lAlea() * 3.6) + (lY - 50) * 0.12
    lPts.push(`${lX.toFixed(1)} ${lY.toFixed(1)}`)
  }
  return lPts
})
const lClip = computed(() => {
  if (!props.moitie) return ''
  const lBord = props.moitie === 'gauche' ? '-20' : '120'
  return `M${lBord} -10L${lFelure.value.join('L')}L${lBord} 110Z`
})
</script>

<template>
  <svg ref="lRacine" class="fp-cachet" viewBox="0 0 100 100" role="img" :aria-label="`Cachet de cire ${lInitiales}`">
    <defs>
      <!-- Flaque bombée : la hauteur vient du flou de sa propre forme -->
      <filter :id="`${lId}-b`" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="3.4" result="h" />
        <feDiffuseLighting in="h" :surfaceScale="2.2 * lEchelle * lLumiere.relief" diffuseConstant="1.2" lighting-color="#ffffff" result="d">
          <feDistantLight azimuth="225" elevation="54" />
        </feDiffuseLighting>
        <feSpecularLighting in="h" :surfaceScale="2.2 * lEchelle * lLumiere.relief" :specularConstant="lLumiere.spec" :specularExponent="lLumiere.exp" :lighting-color="lLumiere.couleur" result="s">
          <feDistantLight azimuth="225" :elevation="lLumiere.hauteur" />
        </feSpecularLighting>
        <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1" result="o" />
        <feComposite in="s" in2="SourceAlpha" operator="in" result="s2" />
        <feComposite in="o" in2="s2" operator="arithmetic" k2="1" k3="1" result="r" />
        <feComposite in="r" in2="SourceAlpha" operator="in" />
      </filter>
      <!-- Disque pressé : hauteur inversée (le bord est haut, le centre bas) -->
      <filter :id="`${lId}-c`" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="f" />
        <feComponentTransfer in="f" result="h"><feFuncA type="table" tableValues="1 0" /></feComponentTransfer>
        <feDiffuseLighting in="h" :surfaceScale="2.4 * lEchelle * lLumiere.relief" diffuseConstant="1.2" lighting-color="#ffffff" result="d">
          <feDistantLight azimuth="225" elevation="54" />
        </feDiffuseLighting>
        <feSpecularLighting in="h" :surfaceScale="2.4 * lEchelle * lLumiere.relief" :specularConstant="lLumiere.spec * 0.8" :specularExponent="lLumiere.exp" :lighting-color="lLumiere.couleur" result="s">
          <feDistantLight azimuth="225" :elevation="lLumiere.hauteur - 2" />
        </feSpecularLighting>
        <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1" result="o" />
        <feComposite in="s" in2="SourceAlpha" operator="in" result="s2" />
        <feComposite in="o" in2="s2" operator="arithmetic" k2="1" k3="1" result="r" />
        <feComposite in="r" in2="SourceAlpha" operator="in" />
      </filter>
      <!-- Empreinte en relief, plus fine -->
      <filter :id="`${lId}-r`" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="0.75" result="h" />
        <feDiffuseLighting in="h" :surfaceScale="1.7 * lEchelle * lLumiere.relief" diffuseConstant="1.2" lighting-color="#ffffff" result="d">
          <feDistantLight azimuth="225" elevation="50" />
        </feDiffuseLighting>
        <feSpecularLighting in="h" :surfaceScale="1.7 * lEchelle * lLumiere.relief" :specularConstant="lLumiere.spec * 0.9" :specularExponent="lLumiere.exp" :lighting-color="lLumiere.couleur" result="s">
          <feDistantLight azimuth="225" :elevation="lLumiere.hauteur - 2" />
        </feSpecularLighting>
        <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1" result="o" />
        <feComposite in="s" in2="SourceAlpha" operator="in" result="s2" />
        <feComposite in="o" in2="s2" operator="arithmetic" k2="1" k3="1" result="r" />
        <feComposite in="r" in2="SourceAlpha" operator="in" />
      </filter>
      <filter :id="`${lId}-o`" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.3" /></filter>
      <clipPath v-if="moitie" :id="`${lId}-m`"><path :d="lClip" /></clipPath>
      <clipPath v-if="fissure" :id="`${lId}-k`"><path :d="lContour" /></clipPath>
    </defs>

    <g :clip-path="moitie ? `url(#${lId}-m)` : undefined">
      <!-- ombre portée, courte : la cire est épaisse mais posée -->
      <path :d="lContour" :fill="lOmbre" opacity="0.42" transform="translate(0.9 1.8)" :filter="`url(#${lId}-o)`" />
      <path :d="lContour" :fill="lCire.cire" :filter="`url(#${lId}-b)`" />
      <!-- bourrelet chassé par la matrice -->
      <ellipse cx="50" cy="50" :rx="lDisque.rx + 1.6" :ry="lDisque.ry + 1.6" fill="none" :stroke="lCire.cire" stroke-width="3.6" :filter="`url(#${lId}-r)`" />
      <ellipse cx="50" cy="50" :rx="lDisque.rx" :ry="lDisque.ry" :fill="lCire.cire" :filter="`url(#${lId}-c)`" />

      <!-- empreinte -->
      <g :fill="lCire.cire" :filter="`url(#${lId}-r)`">
        <g :transform="`translate(50 50) scale(${lReduc}) translate(-50 -50)`">
          <ellipse cx="50" cy="50" :rx="lDisque.rx / lReduc - 4" :ry="lDisque.ry / lReduc - 4" fill="none" :stroke="lCire.cire" stroke-width="0.9" />

          <g v-if="empreinte === 'monogramme'" class="fp-cachet__lettres" text-anchor="middle" :style="{ color: lCire.cire }">
            <text x="38.5" y="58" font-size="29">{{ lettres[0] }}</text>
            <text x="50" y="52.5" font-size="13" font-style="italic">&amp;</text>
            <text x="61.5" y="62" font-size="29">{{ lettres[1] }}</text>
          </g>
          <text v-else-if="empreinte === 'initiales'" class="fp-cachet__lettres" :style="{ color: lCire.cire }" x="50" :y="lInitiales.length > 2 ? 58.5 : 60.5" text-anchor="middle" :font-size="lInitiales.length > 2 ? 21 : 28" letter-spacing="0.5">{{ lInitiales }}</text>

          <g v-else-if="empreinte === 'couronne'">
            <g v-for="(lR, lI) in lCouronne" :key="lI">
              <path :d="lR.tige" fill="none" :stroke="lCire.cire" stroke-width="0.9" />
              <path v-for="(lF, lJ) in lR.feuilles" :key="lJ" :d="lF.d" :transform="lF.transform" />
            </g>
            <text class="fp-cachet__lettres" x="50" y="57.5" text-anchor="middle" font-size="22" :style="{ color: lCire.cire }">{{ lettres[0] }}<tspan font-style="italic" font-size="11" dy="-3">&amp;</tspan><tspan dy="3">{{ lettres[1] }}</tspan></text>
          </g>

          <path v-else-if="empreinte === 'coeur'" d="M50 69C37.5 60.5 28.5 52.4 28.5 42.6c0-7 5-11.6 10.8-11.6 4.8 0 8.4 2.8 10.7 6.9 2.3-4.1 5.9-6.9 10.7-6.9 5.8 0 10.8 4.6 10.8 11.6C71.5 52.4 62.5 60.5 50 69Zm0-6.2c9.4-6.9 16.4-13.2 16.4-20.1 0-4.2-2.9-7-6.4-7-3.8 0-6.6 2.6-8.1 7.1h-3.8c-1.5-4.5-4.3-7.1-8.1-7.1-3.5 0-6.4 2.8-6.4 7 0 6.9 7 13.2 16.4 20.1Z" fill-rule="evenodd" />

          <g v-else-if="empreinte === 'feuille'" fill="none" :stroke="lCire.cire" stroke-linecap="round">
            <path d="M33 68C32 48 44 33 68 30c1 22-12 37-35 38Z" stroke-width="2.2" stroke-linejoin="round" />
            <path d="M33 68 62 37" stroke-width="1.5" />
            <path d="M40 60.5l-1.3-9M46 54l-1-10.5M52 47.6l-.4-9.8M57.5 42l.1-6.6M40 60.5l9.4.6M46 54l10 .3M52 47.6l8.6-.5" stroke-width="1.15" />
          </g>

          <g v-else-if="empreinte === 'anneaux'" fill="none" :stroke="lCire.cire">
            <circle cx="43" cy="53" r="12.5" stroke-width="3.4" />
            <circle cx="57" cy="47" r="12.5" stroke-width="3.4" />
            <path d="M54.5 36.5l2.5-4.2 2.5 4.2-2.5 1.6Z" :fill="lCire.cire" stroke-width="0.6" />
          </g>

          <g v-else-if="empreinte === 'etoile'">
            <path d="M50 27.5l5.4 15.6 16.5.4-13.1 10 4.7 15.8L50 59.9l-13.5 9.4 4.7-15.8-13.1-10 16.5-.4Z" />
            <circle v-for="(lP, lK) in mPoints" :key="lK" :cx="lP[0]" :cy="lP[1]" r="0.9" />
          </g>

          <g v-else-if="empreinte === 'abeille'">
            <!-- ailes -->
            <path d="M48.5 44.5C42 36 32.5 31.5 29.5 35.5c-2.7 3.6 5.6 10.5 18.2 11.4Z" />
            <path d="M51.5 44.5C58 36 67.5 31.5 70.5 35.5c2.7 3.6-5.6 10.5-18.2 11.4Z" />
            <path d="M48 48.5c-6.6 1-13.6 4.8-13.1 8.4.5 3.2 8.5 1.3 13.6-5.3Z" />
            <path d="M52 48.5c6.6 1 13.6 4.8 13.1 8.4-.5 3.2-8.5 1.3-13.6-5.3Z" />
            <!-- tête, corselet, abdomen rayé -->
            <circle cx="50" cy="35" r="3.6" />
            <ellipse cx="50" cy="44" rx="4.6" ry="5.2" />
            <path d="M50 49.5c4.3 0 6.3 4.5 6.3 9.2 0 5.6-3.3 10.8-6.3 13.3-3-2.5-6.3-7.7-6.3-13.3 0-4.7 2-9.2 6.3-9.2Z" />
            <g fill="none" :stroke="lOmbre" stroke-width="0.9" opacity="0.55"><path d="M44.2 56h11.6M44.4 61h11.2M45.6 66h8.8" /></g>
            <g fill="none" :stroke="lCire.cire" stroke-width="1" stroke-linecap="round"><path d="M48.4 32c-1.5-2.5-3.4-3.6-5.4-3.6M51.6 32c1.5-2.5 3.4-3.6 5.4-3.6M45.6 45.5l-5 3.4M54.4 45.5l5 3.4M45.8 50l-4.4 5.4M54.2 50l4.4 5.4" /></g>
          </g>

          <g v-else-if="empreinte === 'fleur'">
            <ellipse v-for="lK in 6" :key="lK" cx="50" cy="37.5" rx="6.4" ry="11.5" :transform="`rotate(${lK * 60} 50 50)`" />
            <circle cx="50" cy="50" r="5.4" :fill="lOmbre" opacity="0.35" />
            <circle cx="50" cy="50" r="4.2" />
          </g>
        </g>
      </g>

      <!-- fêlure, juste avant la cassure -->
      <path v-if="fissure" :clip-path="`url(#${lId}-k)`" class="fp-cachet__felure" :d="`M${lFelure.join('L')}`" fill="none" :stroke="lOmbre" stroke-width="1.3" stroke-linejoin="bevel" pathLength="1" />
    </g>
  </svg>
</template>

<style scoped>
.fp-cachet { display: block; width: 100%; height: auto; overflow: visible; }
.fp-cachet__lettres { font-family: 'Cormorant Garamond', Garamond, serif; font-weight: 600; stroke: currentColor; stroke-width: 0.7; paint-order: stroke; }
.fp-cachet__felure { stroke-dasharray: 1; stroke-dashoffset: 1; animation: fp-felure 180ms ease-out forwards; }
@keyframes fp-felure { to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) { .fp-cachet__felure { animation: none; stroke-dashoffset: 0; } }
</style>
