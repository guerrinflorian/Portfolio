<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Photo du couple sur la carte : forme (rectangle, arche, ovale, cercle, pleine page, polaroid),
// filtre (sépia doux, noir et blanc, délavé) et cadrage (point d'intérêt). Remplit son conteneur.
import type { FairePart, ImageFairePart } from '~/composables/mariage/useFairePart'

// `ratio` = hauteur / largeur de la fenêtre : sert à tracer une arche en plein cintre (rayon = demi-largeur).
const props = withDefaults(defineProps<{ image: ImageFairePart; forme: FairePart['photo']['forme']; filtre: FairePart['photo']['filtre']; legende?: string; ratio?: number }>(), { ratio: 1.2 })
const mFiltres = { aucun: 'none', sepia: 'sepia(0.42) saturate(0.85) contrast(0.96) brightness(1.02)', nb: 'grayscale(1) contrast(1.06) brightness(1.03)', delave: 'saturate(0.55) contrast(0.86) brightness(1.08)' }
const lFenetre = computed(() => (props.forme === 'arche' ? { borderRadius: `50% 50% 0 0 / ${(50 / props.ratio).toFixed(2)}% ${(50 / props.ratio).toFixed(2)}% 0 0` } : {}))
const lStyle = computed(() => ({ objectPosition: `${props.image.x ?? 50}% ${props.image.y ?? 50}%`, filter: mFiltres[props.filtre] }))
</script>

<template>
  <figure class="fpph" :class="`fpph--${forme}`">
    <div class="fpph__fenetre" :style="lFenetre"><img :src="image.url" alt="" :style="lStyle"></div>
    <figcaption v-if="forme === 'polaroid' && legende" class="fpph__legende">{{ legende }}</figcaption>
  </figure>
</template>

<style scoped>
.fpph { margin: 0; width: 100%; height: 100%; position: relative; display: flex; flex-direction: column; }
.fpph__fenetre { position: relative; flex: 1; min-height: 0; overflow: hidden; }
.fpph__fenetre img { display: block; width: 100%; height: 100%; object-fit: cover; }
.fpph--rectangle .fpph__fenetre::after { content: ''; position: absolute; inset: calc(var(--u) * 1.2); border: calc(var(--u) * 0.12) solid rgba(255, 255, 255, 0.55); pointer-events: none; }
.fpph--ovale .fpph__fenetre { border-radius: 50%; }
.fpph--cercle .fpph__fenetre { border-radius: 50%; aspect-ratio: 1; flex: none; width: 100%; margin: auto; max-height: 100%; }
.fpph--polaroid { background: #fbfaf6; padding: calc(var(--u) * 2.2) calc(var(--u) * 2.2) 0; box-shadow: 0 calc(var(--u) * 0.3) calc(var(--u) * 1.2) rgba(40, 28, 18, 0.22); }
.fpph__legende { height: calc(var(--u) * 9); display: grid; place-items: center; font-family: var(--fp-f-script); font-size: calc(var(--u) * 5); color: #3b2d22; }
</style>
