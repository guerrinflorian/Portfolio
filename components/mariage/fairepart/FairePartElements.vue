<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Éléments libres posés sur la carte (badge « Save the date », ruban, washi tape, timbre, oblitération,
// cœur, étiquette, texte, motif de la bibliothèque). Coordonnées en % de la carte, largeur en % de la
// largeur, rotation en degrés. En mode `editable` : glisser pour déplacer, poignée d'angle pour
// redimensionner, poignée ronde pour pivoter (souris et doigt) ; flèches du clavier pour ajuster.
import type { ElementCarte, FairePart, FairePartCompose } from '~/composables/mariage/useFairePart'
import { vignetteMotif } from '~/composables/mariage/useFairePartMotifs'

const props = defineProps<{ elements: ElementCarte[]; fp: FairePart; c: FairePartCompose; editable?: boolean; selection?: string | null; peinture: string }>()
const emit = defineEmits<{ 'update:selection': [pId: string | null]; element: [pE: ElementCarte] }>()
const lId = useId()

function couleur(pE: ElementCarte) {
  if (pE.couleur === 'encre') return 'var(--fp-encre)'
  if (pE.couleur === 'accent') return 'var(--fp-orne)'
  if (pE.couleur === 'dorure') return props.peinture !== 'currentColor' ? props.peinture : 'var(--fp-orne)'
  return pE.couleur
}
const police = (pE: ElementCarte) => (pE.police === 'script' ? 'var(--fp-f-script)' : pE.police === 'capitales' ? 'var(--fp-f-caps)' : 'var(--fp-f-texte)')
const lDateCourte = computed(() => (props.c.date.connue ? `${props.c.date.j}.${props.c.date.m}.${props.c.date.a}` : 'bientôt'))

// ── Manipulation ──
type Geste = { mode: 'deplacer' | 'taille' | 'rotation'; e: ElementCarte; x0: number; y0: number; boite: DOMRect; centre: [number, number]; d0: number; a0: number }
let mGeste: Geste | null = null
function debut(pEv: PointerEvent, pE: ElementCarte, pMode: Geste['mode']) {
  if (!props.editable) return
  pEv.preventDefault(); pEv.stopPropagation()
  emit('update:selection', pE.id)
  const lCarte = (pEv.currentTarget as HTMLElement).closest('.fp-carte') as HTMLElement
  const lB = lCarte.getBoundingClientRect()
  const lC: [number, number] = [lB.left + (pE.x / 100) * lB.width, lB.top + (pE.y / 100) * lB.height]
  mGeste = { mode: pMode, e: { ...pE }, x0: pEv.clientX, y0: pEv.clientY, boite: lB, centre: lC, d0: Math.hypot(pEv.clientX - lC[0], pEv.clientY - lC[1]) || 1, a0: Math.atan2(pEv.clientY - lC[1], pEv.clientX - lC[0]) }
  window.addEventListener('pointermove', bouge)
  window.addEventListener('pointerup', fin, { once: true })
  window.addEventListener('pointercancel', fin, { once: true })
}
function bouge(pEv: PointerEvent) {
  const g = mGeste; if (!g) return
  const lE = { ...g.e }
  if (g.mode === 'deplacer') {
    lE.x = Math.round((g.e.x + ((pEv.clientX - g.x0) / g.boite.width) * 100) * 10) / 10
    lE.y = Math.round((g.e.y + ((pEv.clientY - g.y0) / g.boite.height) * 100) * 10) / 10
  } else if (g.mode === 'taille') {
    const d = Math.hypot(pEv.clientX - g.centre[0], pEv.clientY - g.centre[1])
    lE.l = Math.round(Math.min(100, Math.max(4, g.e.l * (d / g.d0))) * 10) / 10
  } else {
    const a = Math.atan2(pEv.clientY - g.centre[1], pEv.clientX - g.centre[0])
    let r = g.e.r + ((a - g.a0) * 180) / Math.PI
    r = ((r + 540) % 360) - 180
    if (Math.abs(r) < 3) r = 0                                   // aimant à l'horizontale
    lE.r = Math.round(r)
  }
  emit('element', lE)
}
function fin() { mGeste = null; window.removeEventListener('pointermove', bouge) }
onBeforeUnmount(fin)
function clavier(pEv: KeyboardEvent, pE: ElementCarte) {
  if (!props.editable) return
  const lPas = pEv.shiftKey ? 2 : 0.5
  const lD: Record<string, [number, number]> = { ArrowLeft: [-lPas, 0], ArrowRight: [lPas, 0], ArrowUp: [0, -lPas], ArrowDown: [0, lPas] }
  if (lD[pEv.key]) { pEv.preventDefault(); emit('element', { ...pE, x: pE.x + lD[pEv.key][0], y: pE.y + lD[pEv.key][1] }) }
}
</script>

<template>
  <div class="fpel-calque" :class="{ 'fpel-calque--edition': editable }" @pointerdown.self="emit('update:selection', null)">
    <div
      v-for="lE in elements" :key="lE.id" class="fpel" :class="[`fpel--${lE.sorte}`, { 'fpel--choisi': editable && selection === lE.id }]"
      :style="{ left: `${lE.x}%`, top: `${lE.y}%`, width: `${lE.l}%`, transform: `translate(-50%, -50%) rotate(${lE.r}deg)`, '--ue': `calc(${lE.l / 100} * 1cqw)`, color: couleur(lE), fontFamily: police(lE) }"
      :tabindex="editable ? 0 : undefined" :role="editable ? 'button' : undefined" :aria-label="editable ? `Élément ${lE.sorte} : glisser pour déplacer` : undefined"
      @pointerdown="debut($event, lE, 'deplacer')" @keydown="clavier($event, lE)"
    >
      <!-- Badge Save the date -->
      <svg v-if="lE.sorte === 'savethedate'" viewBox="0 0 100 100" class="fpel__svg" fill="none" stroke="currentColor">
        <defs><path :id="`${lId}-${lE.id}-h`" d="M50 50m-36 0a36 36 0 1 1 72 0" /><path :id="`${lId}-${lE.id}-b`" d="M14 50a36 36 0 0 0 72 0" /></defs>
        <circle cx="50" cy="50" r="47" stroke-width="1.4" /><circle cx="50" cy="50" r="43.5" stroke-width="0.5" /><circle cx="50" cy="50" r="27" stroke-width="0.5" />
        <text class="fpel__circ" fill="currentColor" stroke="none" text-anchor="middle"><textPath :href="`#${lId}-${lE.id}-h`" startOffset="50%">{{ (lE.texte || 'Save the date').toUpperCase() }}</textPath></text>
        <text class="fpel__circ" fill="currentColor" stroke="none" text-anchor="middle" dy="7"><textPath :href="`#${lId}-${lE.id}-b`" startOffset="50%">· {{ lDateCourte }} ·</textPath></text>
        <text x="50" y="57" text-anchor="middle" class="fpel__mono" fill="currentColor" stroke="none">{{ c.monogramme[0] }}&amp;{{ c.monogramme[1] }}</text>
      </svg>
      <!-- Ruban -->
      <svg v-else-if="lE.sorte === 'ruban'" viewBox="0 0 200 52" class="fpel__svg" fill="none" stroke="currentColor" stroke-linejoin="round">
        <path d="M2 16H30V44H2L12 30Z" fill="currentColor" fill-opacity="0.12" stroke-width="1" /><path d="M198 16H170V44H198L188 30Z" fill="currentColor" fill-opacity="0.12" stroke-width="1" />
        <path d="M30 44 40 38V10L30 16M170 44 160 38V10L170 16" fill="currentColor" fill-opacity="0.3" stroke-width="1" />
        <path d="M40 8H160V38H40Z" fill="var(--fp-papier)" stroke-width="1.2" /><path d="M44 12H156M44 34H156" stroke-width="0.4" />
        <text x="100" y="27.5" text-anchor="middle" dominant-baseline="middle" class="fpel__ruban" fill="currentColor" stroke="none" :style="{ fontFamily: police(lE) }">{{ lE.texte || 'Nous nous marions' }}</text>
      </svg>
      <!-- Washi tape -->
      <svg v-else-if="lE.sorte === 'washi'" viewBox="0 0 100 20" class="fpel__svg" preserveAspectRatio="none">
        <defs><pattern :id="`${lId}-${lE.id}-w`" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V5" stroke="currentColor" stroke-width="1.4" stroke-opacity="0.35" /></pattern></defs>
        <path d="M1 2 3 0 6 2 9 0 12 1H88L91 0 94 2 97 0 99 2 100 18 97 20 94 18 91 20 88 19H12L9 20 6 18 3 20 0 18Z" fill="currentColor" fill-opacity="0.32" />
        <path d="M1 2 3 0 6 2 9 0 12 1H88L91 0 94 2 97 0 99 2 100 18 97 20 94 18 91 20 88 19H12L9 20 6 18 3 20 0 18Z" :fill="`url(#${lId}-${lE.id}-w)`" />
      </svg>
      <!-- Timbre -->
      <div v-else-if="lE.sorte === 'timbre'" class="fpel__timbre">
        <div class="fpel__timbre-in">
          <svg :viewBox="vignetteMotif(lE.motif).vue" class="fpel__timbre-dessin"><FairePartDessin :groupes="vignetteMotif(lE.motif).groupes" :trait="0.9" /></svg>
          <span>{{ lE.texte || (c.date.connue ? c.date.a : 'F & L') }}</span>
        </div>
      </div>
      <!-- Oblitération -->
      <svg v-else-if="lE.sorte === 'obliteration'" viewBox="0 0 140 70" class="fpel__svg" fill="none" stroke="currentColor">
        <circle cx="36" cy="35" r="27" stroke-width="1.2" /><circle cx="36" cy="35" r="20" stroke-width="0.5" />
        <path v-for="lI in 5" :key="lI" :d="`M66 ${17 + lI * 6}q9 -4 18 0t18 0t18 0t18 0`" stroke-width="1.1" />
        <text x="36" y="32" text-anchor="middle" class="fpel__oblit" fill="currentColor" stroke="none">{{ (lE.texte || c.lieu.ville || 'Moselle').toUpperCase().slice(0, 14) }}</text>
        <text x="36" y="44" text-anchor="middle" class="fpel__oblit" fill="currentColor" stroke="none">{{ lDateCourte }}</text>
      </svg>
      <!-- Étiquette -->
      <svg v-else-if="lE.sorte === 'etiquette'" viewBox="0 0 140 64" class="fpel__svg" fill="none" stroke="currentColor">
        <path d="M14 4H136V60H14L2 32Z" fill="var(--fp-papier)" stroke-width="1.1" /><circle cx="16" cy="32" r="3.2" stroke-width="0.9" />
        <path d="M13 32C6 30 -2 22 -6 12" stroke-width="0.6" />
        <text x="76" y="33" text-anchor="middle" dominant-baseline="middle" class="fpel__etiq" fill="currentColor" stroke="none" :style="{ fontFamily: police(lE) }">{{ lE.texte || 'Le grand jour' }}</text>
      </svg>
      <!-- Texte libre -->
      <p v-else-if="lE.sorte === 'texte'" class="fpel__texte" :class="`fpel__texte--${lE.police}`">{{ lE.texte || 'Votre texte' }}</p>
      <!-- Cœur ou motif de la bibliothèque -->
      <svg v-else :viewBox="vignetteMotif(lE.sorte === 'coeur' ? 'coeur' : lE.motif).vue" class="fpel__svg">
        <FairePartDessin :groupes="vignetteMotif(lE.sorte === 'coeur' ? 'coeur' : lE.motif).groupes" :trait="0.9" />
      </svg>

      <template v-if="editable && selection === lE.id">
        <span class="fpel__poignee fpel__poignee--taille" title="Redimensionner" @pointerdown="debut($event, lE, 'taille')" />
        <span class="fpel__poignee fpel__poignee--rotation" title="Pivoter" @pointerdown="debut($event, lE, 'rotation')" />
      </template>
    </div>
  </div>
</template>

<style scoped>
.fpel-calque { position: absolute; inset: 0; z-index: 5; pointer-events: none; }
.fpel-calque--edition { pointer-events: auto; }
.fpel { position: absolute; pointer-events: auto; user-select: none; touch-action: none; line-height: 1.1; }
.fpel-calque:not(.fpel-calque--edition) .fpel { pointer-events: none; }
.fpel-calque--edition .fpel { cursor: grab; }
.fpel-calque--edition .fpel:active { cursor: grabbing; }
.fpel--choisi { outline: 1px dashed rgba(60, 45, 35, 0.75); outline-offset: 3px; }
.fpel:focus-visible { outline: 1.5px solid #5a3f2e; outline-offset: 3px; }
.fpel__svg { display: block; width: 100%; height: auto; overflow: visible; }
.fpel__circ { font-family: var(--fp-f-caps); font-size: 8.6px; letter-spacing: 2.2px; }
.fpel__mono { font-family: var(--fp-f-texte); font-size: 22px; font-style: italic; }
.fpel__ruban { font-size: 15px; }
.fpel__oblit { font-family: var(--fp-f-caps); font-size: 7px; letter-spacing: 0.8px; }
.fpel__etiq { font-size: 17px; }
.fpel__texte { margin: 0; text-align: center; white-space: pre-line; font-size: calc(var(--ue) * 16); line-height: 1.15; }
.fpel__texte--capitales { text-transform: uppercase; letter-spacing: 0.24em; font-size: calc(var(--ue) * 9); }
.fpel__texte--texte { font-style: italic; font-size: calc(var(--ue) * 13); }
.fpel__timbre { aspect-ratio: 0.82; padding: calc(var(--ue) * 5); background: radial-gradient(circle at calc(var(--ue) * 5) calc(var(--ue) * 5), transparent calc(var(--ue) * 3.2), #fbf8f1 calc(var(--ue) * 3.4)) calc(var(--ue) * -5) calc(var(--ue) * -5) / calc(var(--ue) * 10) calc(var(--ue) * 10); filter: drop-shadow(0 calc(var(--ue) * 0.6) calc(var(--ue) * 0.8) rgba(40, 28, 18, 0.25)); }
.fpel__timbre-in { height: 100%; border: calc(var(--ue) * 0.6) solid currentColor; display: flex; flex-direction: column; align-items: center; padding: calc(var(--ue) * 6) calc(var(--ue) * 5); background: color-mix(in srgb, currentColor 8%, #fbf8f1); }
.fpel__timbre-dessin { flex: 1; width: 100%; min-height: 0; }
.fpel__timbre-in span { font-family: var(--fp-f-caps); font-size: calc(var(--ue) * 11); letter-spacing: 0.15em; }
.fpel__poignee { position: absolute; width: 14px; height: 14px; background: #faf6ee; border: 1.5px solid #3a2a20; touch-action: none; }
.fpel__poignee::after { content: ''; position: absolute; inset: -10px; }
.fpel__poignee--taille { right: -10px; bottom: -10px; cursor: nwse-resize; border-radius: 1px; }
.fpel__poignee--rotation { left: 50%; top: -26px; margin-left: -7px; border-radius: 50%; cursor: grab; }
.fpel__poignee--rotation::before { content: ''; position: absolute; left: 50%; top: 12px; width: 1px; height: 12px; background: #3a2a20; }
</style>
