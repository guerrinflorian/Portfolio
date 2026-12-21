<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Carte de faire-part, recto ou verso, dans son format (5 × 7, 7 × 5, carré, A6, allongée).
// Toutes les mesures passent par l'unité --u (un pour cent de la largeur, ajusté au format) :
// la carte est la même, au trait près, en vignette, sur un téléphone ou imprimée.
// Couches : papier (teinte + texture) → fond → cadre → ornements → texte → éléments libres.
import { composerFairePart, stylesFairePart, type ElementCarte, type FairePart, type MariagePourFairePart } from '~/composables/mariage/useFairePart'
import { FP_ACCORDS, FP_DORURES, FP_FORMATS, contraste, papierSombre, recetteModele } from '~/composables/mariage/useFairePartStyle'

const props = withDefaults(defineProps<{
  fp: FairePart
  mariage: MariagePourFairePart
  face?: 'recto' | 'verso'
  jeton?: string            // verso : QR code de l'invité (sinon QR d'exemple)
  impression?: boolean      // rendu destiné à l'imprimante (pas de reflets ni de relief d'écran)
  teinte?: boolean          // imprimer la teinte du papier (sinon blanc : papier teinté dans l'imprimante)
  qr?: boolean              // afficher le bloc QR au verso
  editable?: boolean        // éléments libres déplaçables (studio)
  selection?: string | null
}>(), { face: 'recto', impression: false, teinte: true, qr: true, editable: false, selection: null })
const emit = defineEmits<{ 'update:selection': [pId: string | null]; 'element': [pE: ElementCarte] }>()

const lId = useId()
const lC = computed(() => composerFairePart(props.fp, props.mariage))
const lFormat = computed(() => FP_FORMATS[props.fp.format] ?? FP_FORMATS.portrait)
const lHauteur = computed(() => (100 * lFormat.value.h) / lFormat.value.l)     // hauteur en unités de largeur
const lAccord = computed(() => FP_ACCORDS.find((pA) => pA.id === props.fp.typo.accord) ?? FP_ACCORDS[0])
const lSquelette = computed(() => recetteModele(props.fp.modele).squelette)

// Polices : seules celles de la carte sont chargées.
const lFamilles = computed(() => {
  const lF = new Set([lAccord.value.texte, lAccord.value.capitales, lAccord.value.script])
  for (const lE of props.fp.elements) if (lE.sorte === 'texte' || lE.sorte === 'ruban' || lE.sorte === 'etiquette') lF.add(lE.police === 'script' ? lAccord.value.script : lE.police === 'capitales' ? lAccord.value.capitales : lAccord.value.texte)
  return lF
})
if (import.meta.client) watch(lFamilles, (pF) => { chargerPolices(pF) }, { immediate: true })

// Les prénoms longs réduisent le corps des noms, pour ne jamais toucher les marges.
const lEchelleNoms = computed(() => {
  const lLong = Math.max(lC.value.prenom1.length, lC.value.prenom2.length)
  const lL = lLong * (props.fp.typo.noms === 'capitales' ? 1.25 : 1)
  return (lL <= 8 ? 1 : lL <= 10 ? 0.9 : lL <= 12 ? 0.8 : lL <= 15 ? 0.68 : 0.58) * props.fp.typo.echelleNoms
})

const lDorure = computed(() => (props.fp.finition.dorure !== 'aucune' ? FP_DORURES[props.fp.finition.dorure] : null))
const lAplat = computed(() => props.impression && props.fp.finition.dorureAplat)
const lSombre = computed(() => papierSombre(props.fp.couleurs.papier))
const lPapier = computed(() => (props.impression && !props.teinte ? '#ffffff' : props.fp.couleurs.papier))
/** Peinture des ornements SVG (dorure : dégradé dans l'espace de la carte, ou aplat à l'impression). */
const lPeintureOrnement = computed(() => {
  const lCible = props.fp.finition.dorureSur
  if (lDorure.value && lCible !== 'noms') return lAplat.value ? lDorure.value.aplat : `url(#${lId}-or)`
  return 'currentColor'
})

const lStyle = computed(() => {
  const lA = lAccord.value
  const lS: Record<string, string> = {
    ...stylesFairePart(props.fp),
    '--fp-papier': lPapier.value,
    '--u': `${lFormat.value.k}cqw`,
    '--fp-k': String(lEchelleNoms.value),
    '--fp-kt': String(props.fp.typo.echelleTexte),
    '--fp-lh': String(props.fp.typo.interlignage),
    '--fp-track': String(props.fp.typo.approche),
    '--fp-f-texte': `'${lA.texte}', 'Cormorant Garamond', Garamond, serif`,
    '--fp-f-caps': `'${lA.capitales}', 'Cormorant Garamond', Garamond, serif`,
    '--fp-f-script': `'${lA.script}', 'Pinyon Script', cursive`,
    aspectRatio: `${lFormat.value.l} / ${lFormat.value.h}`,
  }
  if (lDorure.value) {
    const lD = lDorure.value
    lS['--fp-or'] = lAplat.value ? lD.aplat : lD.moyen
    lS['--fp-or-texte'] = lAplat.value ? `linear-gradient(${lD.aplat}, ${lD.aplat})` : `linear-gradient(115deg, ${lD.fonce} 0%, ${lD.moyen} 28%, ${lD.clair} 46%, ${lD.moyen} 62%, ${lD.fonce} 100%)`
  }
  const lDecoupe = decoupe()
  if (lDecoupe) lS.clipPath = lDecoupe
  return lS
})

// ── Découpes du papier (bord frangé, timbre, ticket) : polygones en %, calculés en millimètres ──
function decoupe(): string | null {
  const lCadre = props.fp.cadre
  if (lCadre !== 'frange' && lCadre !== 'timbre' && lCadre !== 'ticket') return null
  const L = lFormat.value.l; const H = lFormat.value.h
  const lPts: string[] = []
  const pc = (x: number, y: number) => lPts.push(`${((x / L) * 100).toFixed(3)}% ${((y / H) * 100).toFixed(3)}%`)
  if (lCadre === 'frange') {
    let lA = 7
    const alea = () => { lA = (lA * 9301 + 49297) % 233280; return lA / 233280 }
    const bord = (x0: number, y0: number, x1: number, y1: number, nx: number, ny: number) => {
      const lLong = Math.hypot(x1 - x0, y1 - y0); const n = Math.round(lLong / 1.3)
      for (let i = 0; i < n; i++) { const t = i / n; const e = alea() * 1.1 + (alea() > 0.86 ? 0.7 : 0); pc(x0 + (x1 - x0) * t + nx * e, y0 + (y1 - y0) * t + ny * e) }
    }
    bord(0, 0, L, 0, 0, 1); bord(L, 0, L, H, -1, 0); bord(L, H, 0, H, 0, -1); bord(0, H, 0, 0, 1, 0)
  } else if (lCadre === 'timbre') {
    const r = 1.5; const pas = 4.2
    const bord = (x0: number, y0: number, x1: number, y1: number, nx: number, ny: number) => {
      const lLong = Math.hypot(x1 - x0, y1 - y0); const n = Math.max(2, Math.round(lLong / pas)); const lPas = lLong / n
      const ux = (x1 - x0) / lLong; const uy = (y1 - y0) / lLong
      for (let i = 0; i < n; i++) {
        const cx = x0 + ux * (i + 0.5) * lPas; const cy = y0 + uy * (i + 0.5) * lPas
        pc(cx - ux * r, cy - uy * r)
        for (let k = 1; k < 8; k++) { const a = Math.PI * (k / 8); pc(cx - ux * r * Math.cos(a) + nx * r * Math.sin(a), cy - uy * r * Math.cos(a) + ny * r * Math.sin(a)) }
        pc(cx + ux * r, cy + uy * r)
      }
    }
    bord(0, 0, L, 0, 0, 1); bord(L, 0, L, H, -1, 0); bord(L, H, 0, H, 0, -1); bord(0, H, 0, 0, 1, 0)
  } else {
    // Ticket : coins entaillés (quart de cercle) et deux encoches à mi-hauteur.
    const r = 5; const e = 3; const m = H / 2
    const arc = (cx: number, cy: number, rr: number, a0: number, a1: number) => {
      for (let k = 0; k <= 8; k++) { const a = ((a0 + ((a1 - a0) * k) / 8) * Math.PI) / 180; pc(cx + rr * Math.cos(a), cy + rr * Math.sin(a)) }
    }
    arc(0, 0, r, 90, 0); arc(L, 0, r, 180, 90); arc(L, m, e, 270, 90); arc(L, H, r, 270, 180); arc(0, H, r, 0, -90); arc(0, m, e, 90, -90)
  }
  return `polygon(${lPts.join(',')})`
}

const lFond = computed(() => props.fp.images.fond)
const lElements = computed(() => props.fp.elements.filter((pE) => pE.face === props.face))
const lAvertContraste = computed(() => contraste(props.fp.couleurs.encre, props.fp.couleurs.papier) < 3)
defineExpose({ avertContraste: lAvertContraste })
</script>

<template>
  <article
    class="fp-carte"
    :class="[
      `fp-carte--${fp.modele}`, `fp-carte--${face}`, `fp-format--${fp.format}`, `fp-noms--${fp.typo.noms}`, `fp-texture--${fp.finition.texture}`,
      `fp-relief--${impression ? 'aucun' : fp.finition.relief}`, `fp-aligne--${fp.typo.alignement}`,
      { 'fp-carte--impression': impression, 'fp-carte--texture-imprimee': impression && fp.finition.imprimerTexture, 'fp-carte--sombre': lSombre,
        'fp-dore-noms': lDorure && fp.finition.dorureSur !== 'ornements', 'fp-dore-tout': lDorure && fp.finition.dorureSur === 'tout', 'fp-dore-aplat': lDorure && lAplat },
    ]"
    :style="lStyle"
  >
    <svg class="fp-defs" width="0" height="0" aria-hidden="true">
      <defs v-if="lDorure && !lAplat">
        <linearGradient :id="`${lId}-or`" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" :y2="lHauteur">
          <stop offset="0" :stop-color="lDorure.fonce" /><stop offset="0.3" :stop-color="lDorure.moyen" /><stop offset="0.48" :stop-color="lDorure.clair" />
          <stop offset="0.64" :stop-color="lDorure.moyen" /><stop offset="1" :stop-color="lDorure.fonce" />
        </linearGradient>
      </defs>
    </svg>
    <img
      v-if="lFond" class="fp-carte__fond" :src="lFond.url" alt=""
      :style="{ opacity: lFond.opacite ?? 1, objectPosition: `${lFond.x ?? 50}% ${lFond.y ?? 50}%` }"
    >
    <FairePartCadre :fp="fp" :face="face" :hauteur="lHauteur" :peinture="lPeintureOrnement" />
    <svg v-if="face === 'recto' && fp.ornements.length" class="fp-carte__decor" :viewBox="`0 0 100 ${lHauteur.toFixed(2)}`" preserveAspectRatio="none" aria-hidden="true">
      <FairePartDessin
        v-for="lO in fp.ornements" :key="lO.id"
        :groupes="placerMotif(lO.motif, lO.placement, lHauteur, lO.taille * lFormat.k, lO.densite, lO.id.length)"
        :peinture="lO.couleur === 'dorure' ? (lDorure ? lPeintureOrnement : 'var(--fp-orne)') : lO.couleur === 'encre' ? 'var(--fp-encre)' : lO.couleur === 'accent' ? (lPeintureOrnement !== 'currentColor' ? lPeintureOrnement : 'var(--fp-orne)') : lO.couleur"
        :trait="0.2" class="fp-relief-dessin" :fruit="lO.couleur === 'encre' ? (lDorure && fp.finition.dorureSur !== 'noms' ? lPeintureOrnement : 'var(--fp-orne)') : ''"
      />
    </svg>
    <div class="fp-carte__page">
      <template v-if="face === 'recto'">
        <FairePartRectoEditorial v-if="lSquelette === 'editorial'" :fp="fp" :c="lC" :peinture="lPeintureOrnement" />
        <FairePartRectoMinimal v-else-if="lSquelette === 'minimal'" :fp="fp" :c="lC" :peinture="lPeintureOrnement" />
        <FairePartRectoTypo v-else-if="lSquelette === 'typographique'" :fp="fp" :c="lC" :peinture="lPeintureOrnement" />
        <FairePartRectoPostale v-else-if="lSquelette === 'postale'" :fp="fp" :c="lC" :peinture="lPeintureOrnement" />
        <FairePartRectoPolaroid v-else-if="lSquelette === 'polaroid'" :fp="fp" :c="lC" :peinture="lPeintureOrnement" />
        <FairePartRectoArche v-else-if="lSquelette === 'arche'" :fp="fp" :c="lC" :peinture="lPeintureOrnement" />
        <FairePartRectoCentre v-else :fp="fp" :c="lC" :peinture="lPeintureOrnement" />
      </template>
      <FairePartVerso v-else :fp="fp" :c="lC" :jeton="jeton" :qr="qr" :peinture="lPeintureOrnement" />
    </div>
    <FairePartElements
      v-if="lElements.length" :elements="lElements" :fp="fp" :c="lC" :editable="editable" :selection="selection"
      :peinture="lPeintureOrnement" @update:selection="emit('update:selection', $event)" @element="emit('element', $event)"
    />
  </article>
</template>

<style>
/* Styles partagés par les faces (non scopés, tous préfixés fp-). */
.fp-carte {
  --fp-papier: #f8f2e6; --fp-encre: #4a3426; --fp-orne: #6f7f62; --fp-filet: #d9ccb6; --fp-k: 1; --u: 1cqw;
  --fp-kt: 1; --fp-lh: 1; --fp-track: 1; --fp-or: var(--fp-orne);
  --fp-f-texte: 'Cormorant Garamond', Garamond, serif; --fp-f-caps: 'Cormorant Garamond', serif; --fp-f-script: 'Pinyon Script', cursive;
  position: relative; width: 100%; aspect-ratio: 127 / 178; overflow: hidden;
  container-type: inline-size;
  background: var(--fp-papier); color: var(--fp-encre);
  font-family: var(--fp-f-texte); font-weight: 400;
  font-variant-numeric: oldstyle-nums proportional-nums;
  font-kerning: normal; font-feature-settings: 'kern', 'liga', 'onum';
  text-rendering: optimizeLegibility; -webkit-font-smoothing: antialiased;
  print-color-adjust: exact; -webkit-print-color-adjust: exact;
  line-height: calc(1.3 * var(--fp-lh)); text-align: center;
}
.fp-defs { position: absolute; width: 0; height: 0; }
/* Textures du papier (écran ; à l'impression seulement si demandé) */
.fp-carte:not(.fp-texture--lisse):not(.fp-carte--impression)::after,
.fp-carte--texture-imprimee:not(.fp-texture--lisse)::after {
  content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 6; mix-blend-mode: multiply; opacity: 0.55;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .25 0 0 0 0 .16 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E");
}
.fp-texture--verge::after {
  opacity: 0.9 !important;
  background-image:
    repeating-linear-gradient(90deg, transparent 0 calc(var(--u) * 19.5), rgba(80, 60, 40, 0.07) calc(var(--u) * 19.5) calc(var(--u) * 19.8)),
    repeating-linear-gradient(0deg, transparent 0 calc(var(--u) * 0.36), rgba(80, 60, 40, 0.035) calc(var(--u) * 0.36) calc(var(--u) * 0.48)),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .25 0 0 0 0 .16 0 0 0 .05 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E") !important;
}
.fp-texture--coton::after {
  opacity: 0.8 !important;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.32' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .4 0 0 0 0 .3 0 0 0 0 .2 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E"), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .25 0 0 0 0 .16 0 0 0 .05 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E") !important;
}
.fp-texture--aquarelle::after {
  opacity: 1 !important;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='420' height='420'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.045' numOctaves='5' seed='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .4 0 0 0 0 .3 0 0 0 0 .2 0 0 0 .16 -.03'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E"), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .25 0 0 0 0 .16 0 0 0 .08 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E") !important;
}
.fp-carte--sombre::after { mix-blend-mode: screen !important; opacity: 0.25 !important; }
.fp-carte__fond { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 0; }
.fp-carte__decor { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 1; color: var(--fp-orne); overflow: visible; }
.fp-carte__page { position: absolute; inset: 0; z-index: 2; }

/* Unités : tout est exprimé en --u (1 % de la largeur, corrigé par le format). */
.fp-pc { font-family: var(--fp-f-caps); text-transform: uppercase; font-size: calc(var(--u) * 2.45 * var(--fp-kt)); letter-spacing: calc(0.26em * var(--fp-track)); font-weight: 500; font-variant-numeric: lining-nums; line-height: 1.5; }
.fp-pc--fin { font-weight: 400; letter-spacing: calc(0.32em * var(--fp-track)); }
.fp-it { font-style: italic; }

/* Prénoms selon l'écriture choisie ; --fp-k réduit les prénoms longs. */
.fp-nom { display: block; line-height: 1; white-space: nowrap; }
.fp-noms--script .fp-nom { font-family: var(--fp-f-script); font-weight: 400; font-size: calc(var(--u) * 12.6 * var(--fp-k)); line-height: calc(1.12 * var(--fp-lh)); }
.fp-noms--romaine .fp-nom { font-family: var(--fp-f-texte); font-style: italic; font-weight: 400; font-size: calc(var(--u) * 12 * var(--fp-k)); letter-spacing: -0.005em; }
.fp-noms--capitales .fp-nom { font-family: var(--fp-f-caps); text-transform: uppercase; font-weight: 500; font-size: calc(var(--u) * 8.6 * var(--fp-k)); letter-spacing: calc(0.17em * var(--fp-track)); margin-right: calc(-0.17em * var(--fp-track)); line-height: calc(1.12 * var(--fp-lh)); }
.fp-et { display: block; font-family: var(--fp-f-texte); font-style: italic; color: var(--fp-orne); line-height: 1; }
.fp-noms--script .fp-et { font-size: calc(var(--u) * 8.4 * var(--fp-k)); margin: calc(var(--u) * -1) 0 calc(var(--u) * -0.6); }
.fp-noms--romaine .fp-et { font-size: calc(var(--u) * 6.4 * var(--fp-k)); margin: calc(var(--u) * 0.4) 0; }
.fp-noms--capitales .fp-et { font-size: calc(var(--u) * 6 * var(--fp-k)); margin: calc(var(--u) * 0.8) 0; }
.fp-nom-famille { display: block; font-family: var(--fp-f-caps); font-size: calc(var(--u) * 2.1 * var(--fp-kt)); letter-spacing: 0.34em; margin: calc(var(--u) * 0.6) -0.34em 0 0; text-transform: uppercase; font-weight: 500; opacity: 0.8; }
.fp-noms--script .fp-nom-famille { margin-top: calc(var(--u) * -0.4); }

/* Dorure à chaud : reflet métallique sur les prénoms (ou tout le texte). */
.fp-dore-noms .fp-nom, .fp-dore-noms .fp-et, .fp-dore-tout .fp-dorable {
  background: var(--fp-or-texte); -webkit-background-clip: text; background-clip: text; color: transparent;
  padding: 0 0.35em; margin-left: -0.35em; margin-right: -0.35em;
}
.fp-dore-tout { --fp-filet-couleur: var(--fp-or); }
/* Dorure imprimée en aplat : une simple encre dorée (le texte découpé sur fond n'est pas fiable en PDF). */
.fp-dore-aplat.fp-dore-noms .fp-nom, .fp-dore-aplat.fp-dore-noms .fp-et, .fp-dore-aplat.fp-dore-tout .fp-dorable {
  background: none; -webkit-background-clip: border-box; background-clip: border-box; color: var(--fp-or); padding: 0; margin-left: 0; margin-right: 0;
}

/* Relief : letterpress (encre foulée) ou gaufrage (relief sans encre sur les ornements). */
.fp-relief--letterpress .fp-carte__page { text-shadow: 0 calc(var(--u) * 0.06) 0 rgba(255, 255, 255, 0.55), 0 calc(var(--u) * -0.05) 0 rgba(40, 25, 15, 0.22); }
.fp-relief--letterpress .fp-carte__decor, .fp-relief--letterpress .fp-cadre { filter: drop-shadow(0 0.5px 0 rgba(255, 255, 255, 0.6)) drop-shadow(0 -0.5px 0 rgba(40, 25, 15, 0.2)); }
.fp-relief--gaufrage .fp-carte__decor, .fp-relief--gaufrage .fp-cadre { color: var(--fp-papier) !important; --fp-orne: var(--fp-papier); filter: drop-shadow(0.6px 0.8px 0 rgba(255, 255, 255, 0.85)) drop-shadow(-0.5px -0.6px 0 rgba(60, 40, 25, 0.28)); }
.fp-carte--sombre.fp-relief--letterpress .fp-carte__page { text-shadow: 0 calc(var(--u) * -0.06) 0 rgba(0, 0, 0, 0.5); }

.fp-filet { display: block; height: 0; border-top: calc(var(--u) * 0.16) solid currentColor; opacity: 0.55; }
.fp-orne-teinte { color: var(--fp-orne); }
.fp-inconnu { font-style: italic; opacity: 0.85; }
</style>
