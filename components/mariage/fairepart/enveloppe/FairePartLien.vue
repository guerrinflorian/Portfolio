<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Ce qui entoure l'enveloppe fermée : ficelle kraft (deux brins torsadés), ruban satin (reflets plats),
// ruban velours (mat, poil fin), ou bande de papier imprimée au monogramme. Dessiné à la taille de l'enveloppe
// (162 × 114), centré sur la hauteur `y` (celle du cachet).
import { luminance, melangerTeintes, type LienEnveloppe } from '~/composables/mariage/useFairePartPage'

const props = withDefaults(defineProps<{
  lien: LienEnveloppe
  couleur?: string
  y?: number
  noms?: string          // « Florian & Lisa »
  date?: string          // « 25 · IX · 2027 »
  face?: 'dos' | 'recto'
}>(), { couleur: '', y: 63, noms: '', date: '', face: 'dos' })

const lId = useId()
const lTeinte = computed(() => {
  if (props.couleur) return props.couleur
  return { ficelle: '#b9976a', satin: '#efe6d6', velours: '#5f3a34', bande: '#f3ecdf', aucun: '#000000' }[props.lien]
})
const lFonce = computed(() => melangerTeintes(lTeinte.value, '#1d130c', 0.28))
const lClair = computed(() => melangerTeintes(lTeinte.value, '#ffffff', 0.45))
const lEncreBande = computed(() => (luminance(lTeinte.value) < 0.25 ? '#f3ebdd' : '#4a3426'))
</script>

<template>
  <div class="fp-lien-racine">
  <svg class="fp-lien" viewBox="0 0 162 114" preserveAspectRatio="none" aria-hidden="true">
    <g v-if="lien === 'ficelle'">
      <path :d="`M-2 ${y + 1.9}C40 ${y + 1.2} 120 ${y + 2.6} 164 ${y + 1.6}`" fill="none" stroke="#2b1d12" stroke-width="1.8" opacity="0.13" />
      <path :d="`M-2 ${y - 0.5}C40 ${y - 1.1} 120 ${y + 0.2} 164 ${y - 0.7}`" fill="none" :stroke="lTeinte" stroke-width="1.05" />
      <path :d="`M-2 ${y + 0.6}C40 ${y + 0.1} 120 ${y + 1.3} 164 ${y + 0.4}`" fill="none" :stroke="lTeinte" stroke-width="1.05" />
      <path :d="`M-2 ${y - 0.5}C40 ${y - 1.1} 120 ${y + 0.2} 164 ${y - 0.7}`" fill="none" :stroke="lFonce" stroke-width="1.05" stroke-dasharray="0.35 0.9" opacity="0.7" />
      <path :d="`M-2 ${y + 0.6}C40 ${y + 0.1} 120 ${y + 1.3} 164 ${y + 0.4}`" fill="none" :stroke="lFonce" stroke-width="1.05" stroke-dasharray="0.35 0.9" stroke-dashoffset="0.6" opacity="0.7" />
      <path :d="`M-2 ${y - 0.75}C40 ${y - 1.35} 120 ${y - 0.05} 164 ${y - 0.95}`" fill="none" :stroke="lClair" stroke-width="0.25" opacity="0.7" />
    </g>

    <g v-else-if="lien === 'satin'">
      <rect x="-2" :y="y - 3.4" width="166" height="7.8" fill="#2b1d12" opacity="0.12" />
      <rect x="-2" :y="y - 3.8" width="166" height="7.6" :fill="lTeinte" />
      <rect x="-2" :y="y - 2.2" width="166" height="0.8" fill="#fff" opacity="0.2" />
      <rect x="-2" :y="y + 1.8" width="166" height="1.6" fill="#000" opacity="0.05" />
      <path :d="`M-2 ${y - 3.6}H164M-2 ${y + 3.6}H164`" :stroke="lFonce" stroke-width="0.35" opacity="0.6" />
    </g>

    <g v-else-if="lien === 'velours'">
      <defs>
        <pattern :id="`${lId}-p`" width="1.4" height="1.4" patternUnits="userSpaceOnUse">
          <rect width="1.4" height="1.4" :fill="lTeinte" /><circle cx="0.5" cy="0.5" r="0.32" :fill="lFonce" opacity="0.35" /><circle cx="1.2" cy="1.1" r="0.22" :fill="lClair" opacity="0.18" />
        </pattern>
      </defs>
      <rect x="-2" :y="y - 3.6" width="166" height="8.4" fill="#2b1d12" opacity="0.16" />
      <rect x="-2" :y="y - 4" width="166" height="8" :fill="`url(#${lId}-p)`" />
      <rect x="-2" :y="y - 4" width="166" height="1.1" :fill="lClair" opacity="0.22" />
      <rect x="-2" :y="y + 2.6" width="166" height="1.4" fill="#000" opacity="0.14" />
    </g>

    <g v-else-if="lien === 'bande'">
      <rect x="-2" :y="y - 11" width="166" height="23.4" fill="#2b1d12" opacity="0.12" />
      <rect x="-2" :y="y - 11.5" width="166" height="23" :fill="lTeinte" />
      <path :d="`M-2 ${y - 9.2}H164M-2 ${y + 9.2}H164`" :stroke="lEncreBande" stroke-width="0.25" opacity="0.45" />
    </g>
  </svg>
  <!-- texte de la bande : en HTML pour garder des lettres nettes malgré l'étirement du dessin -->
  <div v-if="lien === 'bande' && (noms || date)" class="fp-lien__bande" :class="`fp-lien__bande--${face}`" :style="{ top: `${(y / 114) * 100}%`, color: lEncreBande }">
    <span>{{ noms }}</span><span>{{ date }}</span>
  </div>
  </div>
</template>

<style scoped>
.fp-lien-racine { position: absolute; inset: 0; pointer-events: none; }
.fp-lien { position: absolute; inset: 0; width: 100%; height: 100%; display: block; overflow: visible; pointer-events: none; }
.fp-lien__bande {
  position: absolute; left: 6%; right: 6%; transform: translateY(-50%); display: flex; justify-content: space-between; align-items: center;
  font-family: 'Cormorant Garamond', serif; font-weight: 500; font-size: 2.6cqw; letter-spacing: 0.32em; text-transform: uppercase; pointer-events: none;
}
.fp-lien__bande--recto { justify-content: center; gap: 4cqw; }
</style>
