<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Page invité · mot de la fin : le message des mariés (par défaut, celui du faire-part) et leur signature.
import { typo, type FairePart, type FairePartCompose } from '~/composables/mariage/useFairePart'

const props = defineProps<{ fp: FairePart; c: FairePartCompose }>()
const lS = computed(() => props.fp.page.fin)
const lTexte = computed(() => lS.value.texte.trim() ? typo(lS.value.texte) : (props.fp.afficher.message ? props.c.message : ''))
const lSignature = computed(() => lS.value.signature.trim() || `${props.c.prenom1} & ${props.c.prenom2}`)
</script>

<template>
  <section v-if="lTexte || lS.titre" class="fpp-section fpfin">
    <FairePartOrnement nom="rameau" class="fpfin__orne" :trait="0.9" />
    <h2 v-if="lS.titre" class="fpp-titre">{{ lS.titre }}</h2>
    <blockquote v-if="lTexte">{{ lTexte }}</blockquote>
    <p class="fpfin__signe">{{ lSignature }}</p>
  </section>
</template>

<style scoped>
.fpfin { text-align: center; }
.fpfin__orne { width: 120px; margin: 0 auto 18px; color: var(--sauge); }
.fpfin blockquote { margin: 10px 0 0; font-family: var(--f-titre); font-style: italic; font-size: 23px; line-height: 1.42; text-wrap: balance; white-space: pre-line; }
.fpfin__signe { margin: 16px 0 0; font-family: 'Pinyon Script', var(--f-titre); font-size: 32px; color: var(--brun); }
</style>
