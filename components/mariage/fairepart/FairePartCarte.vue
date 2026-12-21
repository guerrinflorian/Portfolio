<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Carte de faire-part 5 × 7 pouces (127 × 178 mm), recto ou verso.
// Toutes les mesures sont en unités de conteneur (cqw = 1 % de la largeur de la carte) :
// la carte est la même, au trait près, en vignette de 200 px, sur un téléphone ou imprimée.
import '@fontsource/pinyon-script/400.css'
import { composerFairePart, stylesFairePart, type FairePart, type MariagePourFairePart } from '~/composables/mariage/useFairePart'

const props = withDefaults(defineProps<{
  fp: FairePart
  mariage: MariagePourFairePart
  face?: 'recto' | 'verso'
  jeton?: string            // verso : QR code de l'invité (sinon QR d'exemple)
  impression?: boolean      // pas de grain d'écran, teinte du papier selon `teinte`
  teinte?: boolean          // imprimer la teinte du papier (sinon blanc : papier teinté dans l'imprimante)
  qr?: boolean              // afficher le bloc QR au verso
}>(), { face: 'recto', impression: false, teinte: true, qr: true })

const lC = computed(() => composerFairePart(props.fp, props.mariage))

// Les prénoms longs réduisent le corps des noms, pour ne jamais toucher les marges.
const lEchelleNoms = computed(() => {
  const lLong = Math.max(lC.value.prenom1.length, lC.value.prenom2.length)
  const lCap = props.fp.police === 'capitales' ? 1.25 : 1
  const lL = lLong * lCap
  return lL <= 8 ? 1 : lL <= 10 ? 0.9 : lL <= 12 ? 0.8 : lL <= 15 ? 0.68 : 0.58
})

const lStyle = computed(() => ({
  ...stylesFairePart(props.fp),
  '--fp-k': String(lEchelleNoms.value),
  ...(props.impression && !props.teinte ? { '--fp-papier': '#ffffff' } : {}),
}))
const lFond = computed(() => props.fp.images.fond)
</script>

<template>
  <article
    class="fp-carte"
    :class="[`fp-carte--${fp.modele}`, `fp-carte--${face}`, `fp-police--${fp.police}`, { 'fp-carte--impression': impression }]"
    :style="lStyle"
  >
    <img
      v-if="lFond" class="fp-carte__fond" :src="lFond.url" alt=""
      :style="{ opacity: lFond.opacite ?? 1, objectPosition: `${lFond.x ?? 50}% ${lFond.y ?? 50}%` }"
    >
    <div class="fp-carte__page">
      <template v-if="face === 'recto'">
        <FairePartRectoEditorial v-if="fp.modele === 'editorial'" :fp="fp" :c="lC" />
        <FairePartRectoBotanique v-else-if="fp.modele === 'botanique'" :fp="fp" :c="lC" />
        <FairePartRectoGravure v-else-if="fp.modele === 'gravure'" :fp="fp" :c="lC" />
        <FairePartRectoClassique v-else :fp="fp" :c="lC" />
      </template>
      <FairePartVerso v-else :fp="fp" :c="lC" :jeton="jeton" :qr="qr" />
    </div>
  </article>
</template>

<style>
/* Styles partagés par les faces (non scopés, tous préfixés fp-). */
.fp-carte {
  --fp-papier: #f8f2e6; --fp-encre: #4a3426; --fp-orne: #6f7f62; --fp-filet: #d9ccb6; --fp-k: 1;
  position: relative; width: 100%; aspect-ratio: 127 / 178; overflow: hidden;
  container-type: inline-size;
  background: var(--fp-papier); color: var(--fp-encre);
  font-family: 'Cormorant Garamond', Garamond, 'Times New Roman', serif; font-weight: 400;
  font-variant-numeric: oldstyle-nums proportional-nums;
  font-kerning: normal; font-feature-settings: 'kern', 'liga', 'onum';
  text-rendering: optimizeLegibility; -webkit-font-smoothing: antialiased;
  print-color-adjust: exact; -webkit-print-color-adjust: exact;
  line-height: 1.3; text-align: center;
}
/* Grain du papier (écran seulement) */
.fp-carte:not(.fp-carte--impression)::after {
  content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 3; mix-blend-mode: multiply; opacity: 0.55;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .25 0 0 0 0 .16 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E");
}
.fp-carte__fond { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 0; }
.fp-carte__page { position: absolute; inset: 0; z-index: 1; }

/* Petites capitales « d'imprimeur » : capitales réduites, approche ouverte, compensée à droite. */
.fp-pc { text-transform: uppercase; font-size: 2.45cqw; letter-spacing: 0.26em; font-weight: 500; font-variant-numeric: lining-nums; line-height: 1.5; }
.fp-pc--fin { font-weight: 400; letter-spacing: 0.32em; }
.fp-it { font-style: italic; }

/* Prénoms selon la police choisie ; --fp-k réduit les prénoms longs. */
.fp-nom { display: block; line-height: 1; white-space: nowrap; }
.fp-police--script .fp-nom { font-family: 'Pinyon Script', 'Cormorant Garamond', cursive; font-weight: 400; font-size: calc(12.6cqw * var(--fp-k)); line-height: 1.12; }
.fp-police--romaine .fp-nom { font-style: italic; font-weight: 400; font-size: calc(12cqw * var(--fp-k)); letter-spacing: -0.005em; }
.fp-police--capitales .fp-nom { text-transform: uppercase; font-weight: 500; font-size: calc(7.4cqw * var(--fp-k)); letter-spacing: 0.17em; margin-right: -0.17em; line-height: 1.12; }
.fp-et { display: block; font-style: italic; color: var(--fp-orne); line-height: 1; }
.fp-police--script .fp-et { font-size: 8.4cqw; margin: -1cqw 0 -0.6cqw; }
.fp-police--romaine .fp-et { font-size: 6.4cqw; margin: 0.4cqw 0; }
.fp-police--capitales .fp-et { font-size: 6cqw; margin: 0.8cqw 0; }
.fp-nom-famille { display: block; font-size: 2.1cqw; letter-spacing: 0.34em; margin: 0.6cqw -0.34em 0 0; text-transform: uppercase; font-weight: 500; opacity: 0.8; }
.fp-police--script .fp-nom-famille { margin-top: -0.4cqw; }

/* Filet fin */
.fp-filet { display: block; height: 0; border-top: 0.16cqw solid currentColor; opacity: 0.55; }
.fp-orne-teinte { color: var(--fp-orne); }
.fp-inconnu { font-style: italic; opacity: 0.85; }
</style>
