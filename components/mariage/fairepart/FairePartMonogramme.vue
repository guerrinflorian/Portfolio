<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Monogramme des mariés : couronne (branche de la bibliothèque), cercle, écusson, cartouche,
// lettres entrelacées, sceau (texte circulaire), monogramme-date. Occupe la largeur de son conteneur.
import type { FairePart, FairePartCompose } from '~/composables/mariage/useFairePart'
import { couronneMotif, vignetteMotif } from '~/composables/mariage/useFairePartMotifs'

const props = defineProps<{ fp: FairePart; c: FairePartCompose; peinture: string; variante?: FairePart['monogramme']['style'] }>()
const lStyle = computed(() => props.variante ?? props.fp.monogramme.style)
const lId = useId()
const lPeint = computed(() => (props.peinture !== 'currentColor' ? props.peinture : 'var(--fp-orne)'))
const lCouronne = computed(() => couronneMotif(props.fp.monogramme.motif, [100, 100], 76, 1.05))
const lLaurier = computed(() => couronneMotif(props.fp.monogramme.motif || 'laurier', [100, 104], 70, 0.85, 9).slice(0, 2))
const lCartouche = computed(() => vignetteMotif('cartouche'))
const lTexteSceau = computed(() => {
  const lD = props.c.date.connue ? props.c.date.romains : ''
  return `${props.c.prenom1} & ${props.c.prenom2}${lD ? ` · ${lD}` : ''} · `.toUpperCase()
})
const lDateCourte = computed(() => (props.c.date.connue ? `${props.c.date.j}.${props.c.date.m}.${props.c.date.a.slice(2)}` : ''))
</script>

<template>
  <div class="fpm" :class="`fpm--${lStyle}`">
    <!-- Couronne de feuillage -->
    <svg v-if="lStyle === 'couronne'" viewBox="-8 -6 216 214" aria-hidden="true" class="fpm__svg">
      <FairePartDessin :groupes="lCouronne" :peinture="lPeint" :trait="1.15" />
    </svg>
    <!-- Cercle double -->
    <svg v-else-if="lStyle === 'cercle'" viewBox="0 0 200 200" aria-hidden="true" class="fpm__svg" fill="none" :stroke="lPeint" stroke-linecap="round">
      <circle cx="100" cy="100" r="88" stroke-width="1.4" /><circle cx="100" cy="100" r="81" stroke-width="0.6" />
      <path v-for="a in [0, 90, 180, 270]" :key="a" :transform="`rotate(${a} 100 100)`" d="M100 8.5 103 12 100 15.5 97 12Z" :fill="lPeint" stroke="none" />
    </svg>
    <!-- Écusson -->
    <svg v-else-if="lStyle === 'ecusson'" viewBox="0 0 200 210" aria-hidden="true" class="fpm__svg" fill="none" :stroke="lPeint" stroke-linecap="round">
      <FairePartDessin :groupes="lLaurier" :peinture="lPeint" :trait="1.05" />
      <path d="M62 44H138V112C138 140 120 158 100 168C80 158 62 140 62 112Z" stroke-width="1.6" :fill="'var(--fp-papier)'" />
      <path d="M68 50H132V111C132 136 117 151 100 160C83 151 68 136 68 111Z" stroke-width="0.6" />
      <path d="M90 34 100 26 110 34M94 34H106" stroke-width="1" />
    </svg>
    <!-- Cartouche baroque -->
    <svg v-else-if="lStyle === 'cartouche'" :viewBox="lCartouche.vue" aria-hidden="true" class="fpm__svg"><FairePartDessin :groupes="lCartouche.groupes" :peinture="lPeint" :trait="0.75" /></svg>
    <!-- Sceau : texte gravé en cercle -->
    <svg v-else-if="lStyle === 'sceau'" viewBox="0 0 200 200" aria-hidden="true" class="fpm__svg" fill="none" :stroke="lPeint">
      <defs><path :id="`${lId}-c`" d="M100 100m-70 0a70 70 0 1 1 140 0a70 70 0 1 1 -140 0" /></defs>
      <circle cx="100" cy="100" r="90" stroke-width="1.3" /><circle cx="100" cy="100" r="56" stroke-width="0.6" />
      <text class="fpm__circulaire" :fill="lPeint" stroke="none"><textPath :href="`#${lId}-c`" startOffset="0" textLength="430">{{ lTexteSceau }}</textPath></text>
    </svg>

    <!-- Lettres -->
    <div v-if="lStyle === 'entrelace'" class="fpm__entrelace fp-dorable" aria-hidden="true">
      <span class="fpm__e1">{{ c.monogramme[0] }}</span><span class="fpm__e2">{{ c.monogramme[1] }}</span>
    </div>
    <div v-else-if="lStyle === 'date'" class="fpm__datee" aria-hidden="true">
      <span class="fpm__dl fp-dorable">{{ c.monogramme[0] }}<i>&amp;</i>{{ c.monogramme[1] }}</span>
      <span v-if="lDateCourte" class="fpm__dd">{{ lDateCourte }}</span>
    </div>
    <span v-else class="fpm__lettres fp-dorable" aria-hidden="true">
      <span class="fpm__l1">{{ c.monogramme[0] }}</span><span class="fpm__esp">&amp;</span><span class="fpm__l2">{{ c.monogramme[1] }}</span>
    </span>
  </div>
</template>

<style scoped>
.fpm { position: relative; width: 100%; aspect-ratio: 1; display: grid; place-items: center; --m: calc(var(--fp-mono, 28) * var(--u) / 100); }
.fpm__svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.fpm--ecusson { aspect-ratio: 200 / 210; }
.fpm--cartouche { aspect-ratio: 84 / 70; }
.fpm__lettres { position: relative; display: flex; align-items: center; justify-content: center; font-family: var(--fp-f-texte); font-weight: 500; font-size: calc(var(--m) * 35); line-height: 1; padding-bottom: calc(var(--m) * 5); }
.fpm__l1 { transform: translate(calc(var(--m) * 3), calc(var(--m) * -3)); }
.fpm__l2 { transform: translate(calc(var(--m) * -2), calc(var(--m) * 4)); }
.fpm__esp { font-style: italic; font-weight: 400; font-size: 0.47em; color: var(--fp-orne); margin: 0 0.04em; }
.fpm--cercle .fpm__lettres, .fpm--sceau .fpm__lettres { font-size: calc(var(--m) * 30); padding-bottom: 0; }
.fpm--sceau .fpm__lettres { font-size: calc(var(--m) * 22); }
.fpm--ecusson .fpm__lettres { font-size: calc(var(--m) * 27); padding-bottom: calc(var(--m) * 6); }
.fpm--cartouche .fpm__lettres { font-size: calc(var(--m) * 28); padding: 0 0 calc(var(--m) * 3); }
.fpm--cartouche .fpm__l1, .fpm--cartouche .fpm__l2, .fpm--cercle .fpm__l1, .fpm--cercle .fpm__l2 { transform: none; }
.fpm__circulaire { font-family: var(--fp-f-caps); font-size: 13px; letter-spacing: 0.18em; text-transform: uppercase; }
.fpm--entrelace { aspect-ratio: 1.1; }
.fpm__entrelace { position: relative; width: 100%; height: 100%; }
.fpm__e1, .fpm__e2 { position: absolute; line-height: 1; }
.fpm__e1 { left: 14%; top: 4%; font-family: var(--fp-f-caps); font-weight: 400; font-size: calc(var(--m) * 62); }
.fpm__e2 { right: 8%; bottom: 2%; font-family: var(--fp-f-script); font-size: calc(var(--m) * 64); color: var(--fp-orne); }
.fpm--date { aspect-ratio: 1.3; }
.fpm__datee { display: flex; flex-direction: column; align-items: center; gap: calc(var(--m) * 3); }
.fpm__dl { font-family: var(--fp-f-caps); font-size: calc(var(--m) * 30); font-weight: 400; letter-spacing: 0.06em; line-height: 1; border-bottom: calc(var(--m) * 0.5) solid currentColor; padding: 0 0.2em calc(var(--m) * 3); }
.fpm__dl i { font-family: var(--fp-f-texte); font-style: italic; color: var(--fp-orne); font-size: 0.55em; margin: 0 0.12em; vertical-align: 0.2em; }
.fpm__dd { font-family: var(--fp-f-caps); font-size: calc(var(--m) * 7.5); letter-spacing: 0.4em; margin-right: -0.4em; font-variant-numeric: lining-nums; }
</style>
