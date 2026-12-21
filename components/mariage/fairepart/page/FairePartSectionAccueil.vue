<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Page invité · mot d'accueil : un titre à la plume, quelques lignes, et la photo du couple (si elle n'est pas déjà au recto).
import { typo, type FairePart, type FairePartCompose } from '~/composables/mariage/useFairePart'

const props = defineProps<{ fp: FairePart; c: FairePartCompose; prenom?: string }>()
const lS = computed(() => props.fp.page.accueil)
const lPhoto = computed(() => (lS.value.photo && props.fp.modele !== 'editorial' ? props.fp.images.photo : null))
</script>

<template>
  <section class="fpp-section fpac">
    <h2 v-if="lS.titre" class="fpp-titre fpp-titre--script">{{ lS.titre }}</h2>
    <p v-if="lS.texte" class="fpac__texte">{{ typo(lS.texte) }}</p>
    <figure v-if="lPhoto" class="fpac__photo">
      <img :src="lPhoto.url" :alt="`${c.prenom1} et ${c.prenom2}`" loading="lazy" decoding="async" :width="lPhoto.largeur || undefined" :height="lPhoto.hauteur || undefined" :style="{ objectPosition: `${lPhoto.x ?? 50}% ${lPhoto.y ?? 50}%` }">
      <figcaption>{{ c.prenom1 }} &amp; {{ c.prenom2 }}</figcaption>
    </figure>
  </section>
</template>

<style scoped>
.fpac { text-align: center; }
.fpac__texte { margin: 14px auto 0; max-width: 480px; font-family: var(--f-titre); font-size: 21px; line-height: 1.5; white-space: pre-line; text-wrap: pretty; color: var(--encre); }
.fpac__photo { margin: 34px auto 0; max-width: 460px; padding: 10px 10px 0; background: var(--papier-clair); border: 1px solid var(--lin); box-shadow: var(--ombre-feuillet); transform: rotate(-1deg); }
.fpac__photo img { display: block; width: 100%; height: auto; aspect-ratio: 4 / 3; object-fit: cover; background: var(--papier-fonce); }
.fpac__photo figcaption { padding: 10px 0 12px; font-family: 'Pinyon Script', var(--f-titre); font-size: 24px; color: var(--brun); }
</style>
