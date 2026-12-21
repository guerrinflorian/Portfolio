<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Fond de la page invité : papier (grain), lin (trame), aquarelle (lavis aux couleurs du faire-part),
// photo floutée (sous un voile de papier) ou couleur unie. Calque fixe derrière le contenu (absolu dans l'aperçu).
import type { FairePart } from '~/composables/mariage/useFairePart'
import { aquarellePage, couleurFondPage, melangerTeintes } from '~/composables/mariage/useFairePartPage'

const props = withDefaults(defineProps<{ fp: FairePart; apercu?: boolean }>(), { apercu: false })
const lP = computed(() => props.fp.page)

/** Couleur de base : choisie, sinon tirée du papier du faire-part (un ton en dessous, pour que la carte se détache). */
const lBase = computed(() => couleurFondPage(lP.value, props.fp.couleurs?.papier || '#f8f2e6'))
const lLin = computed(() => textureEnveloppe('lin'))
const lAquarelle = computed(() => `url("${aquarellePage(props.fp)}")`)
const lStyle = computed(() => {
  const lS: Record<string, string> = { backgroundColor: lBase.value }
  if (lP.value.fond === 'lin' && lLin.value) { lS.backgroundImage = `url("${lLin.value}")`; lS.backgroundSize = '80px 80px' }
  if (lP.value.fond === 'aquarelle') { lS.backgroundImage = lAquarelle.value; lS.backgroundSize = 'cover'; lS.backgroundPosition = 'center' }
  return lS
})
const lPhoto = computed(() => (lP.value.fond === 'photo' ? lP.value.fondImage : null))
const lVoile = computed(() => melangerTeintes(lBase.value, '#ffffff', 0.2))
</script>

<template>
  <div class="fpfond" :class="{ 'fpfond--apercu': apercu, 'carnet-grain': fp.page.fond === 'papier' || fp.page.fond === 'couleur' }" :style="lStyle" aria-hidden="true">
    <template v-if="lPhoto">
      <img :src="lPhoto.url" alt="" class="fpfond__photo" decoding="async" :style="{ objectPosition: `${lPhoto.x ?? 50}% ${lPhoto.y ?? 50}%` }">
      <div class="fpfond__voile" :style="{ background: lVoile, opacity: fp.page.fondVoile }" />
    </template>
  </div>
</template>

<style scoped>
.fpfond { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
.fpfond--apercu { position: absolute; }
.fpfond__photo { position: absolute; inset: -40px; width: calc(100% + 80px); height: calc(100% + 80px); object-fit: cover; filter: blur(16px) saturate(0.85); transform: translateZ(0); }
.fpfond__voile { position: absolute; inset: 0; }
</style>
