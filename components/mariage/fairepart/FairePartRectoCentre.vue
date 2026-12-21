<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Recto « centré » : la composition de la plupart des modèles. Les marges s'écartent d'elles-mêmes
// pour laisser la place aux ornements (guirlande en haut, prairie en bas, branches sur les côtés)
// et au cadre. En paysage, la carte s'ouvre en deux volets (noms | date et lieu).
import type { FairePart, FairePartCompose } from '~/composables/mariage/useFairePart'

const props = defineProps<{ fp: FairePart; c: FairePartCompose; peinture: string }>()

const lMarges = computed(() => {
  const lO = props.fp.ornements
  const a = (p: string) => lO.filter((pX) => pX.placement === p)
  const lTaille = (p: string, base: number) => Math.max(0, ...a(p).map((pX) => base * pX.taille * (pX.motif === 'prairie' ? 1.25 : pX.motif === 'lavis' ? 0.8 : 1)))
  const lCadre = props.fp.cadre === 'aucun' || props.fp.cadre === 'frange' ? 7.5 : props.fp.cadre === 'anglais' ? 11 : 9.5
  const lCoins = lO.some((pX) => ['coins', 'coins4', 'encadrement', 'coinsHaut'].includes(pX.placement)) ? 15 : 0
  const lCoinsBas = lO.some((pX) => ['coins', 'coins4', 'encadrement', 'coinsBas'].includes(pX.placement)) ? 13 : 0
  return {
    haut: Math.max(lCadre, lCoins, lTaille('haut', 24)),
    bas: Math.max(lCadre, lCoinsBas, lTaille('bas', 20)),
    cote: Math.max(props.fp.cadre === 'aucun' ? 9 : 10.5, lO.some((pX) => pX.placement === 'cotes') ? 18 : 0, lCoins || lCoinsBas ? 11 : 0),
  }
})
const lMono = computed(() => props.fp.monogramme.style !== 'aucun' && !(props.fp.photo.afficher && props.fp.images.photo))
const lPhoto = computed(() => props.fp.photo.afficher && props.fp.images.photo)
// Monogramme plus petit quand une guirlande occupe déjà le haut.
const lTailleMono = computed(() => (lMarges.value.haut > 18 ? 20 : props.fp.monogramme.style === 'ecusson' ? 30 : 27))
const lStyle = computed(() => ({
  '--pad-h': lMarges.value.haut, '--pad-b': lMarges.value.bas, '--pad-c': lMarges.value.cote, '--fp-mono': lTailleMono.value,
}))
const lCitation = computed(() => props.fp.verso.citation === 'recto' && props.c.citation)
</script>

<template>
  <div class="fpc" :style="lStyle">
    <div class="fpc__corps">
      <div class="fpc__volet fpc__volet--a">
        <div v-if="lPhoto" class="fpc__photo" :class="`fpc__photo--${fp.photo.forme}`">
          <FairePartPhoto :image="fp.images.photo!" :forme="fp.photo.forme" :filtre="fp.photo.filtre" :ratio="fp.photo.forme === 'arche' ? 1.25 : 1.2" />
        </div>
        <div v-else-if="lMono" class="fpc__mono">
          <img v-if="fp.images.ornement" :src="fp.images.ornement.url" alt="" class="fpc__mono-img">
          <FairePartMonogramme v-else :fp="fp" :c="c" :peinture="peinture" />
        </div>
        <p v-if="c.annonce" class="fpc__annonce fp-it">{{ c.annonce }}</p>
        <FairePartNoms :fp="fp" :c="c" />
      </div>
      <div class="fpc__volet fpc__volet--b">
        <p v-if="c.invitation" class="fpc__invitation fp-it">{{ c.invitation }}</p>
        <FairePartSeparateur v-if="fp.separateur !== 'aucun'" :sorte="fp.separateur" :peinture="peinture" />
        <FairePartDateBloc :fp="fp" :c="c" />
        <div v-if="fp.afficher.lieu" class="fpc__lieu">
          <span class="fp-pc" :class="{ 'fp-inconnu': !c.lieu.connu }">{{ c.lieu.nom }}</span>
          <span v-if="c.lieu.adresse" class="fpc__adresse fp-it">{{ c.lieu.adresse }}</span>
        </div>
        <blockquote v-if="lCitation" class="fpc__citation fp-it">« {{ c.citation }} »<span v-if="c.citationAuteur" class="fp-pc fp-pc--fin"> {{ c.citationAuteur }}</span></blockquote>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fpc { position: absolute; inset: 0; }
.fpc__corps {
  position: absolute; inset: calc(var(--u) * var(--pad-h)) calc(var(--u) * var(--pad-c)) calc(var(--u) * var(--pad-b));
  display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: calc(var(--u) * 1.6);
}
.fpc__volet { display: contents; }
.fp-aligne--gauche .fpc__corps { align-items: flex-start; text-align: left; }
.fp-aligne--droite .fpc__corps { align-items: flex-end; text-align: right; }
.fpc__mono { position: relative; width: calc(var(--u) * var(--fp-mono)); flex-shrink: 0; }
.fpc__mono-img { display: block; width: 100%; height: auto; }
.fpc__photo { width: calc(var(--u) * 46); height: calc(var(--u) * 52); flex-shrink: 0; }
.fpc__photo--cercle, .fpc__photo--ovale { width: calc(var(--u) * 40); height: calc(var(--u) * 46); }
.fpc__photo--cercle { height: calc(var(--u) * 40); }
.fpc__photo--pleine { width: calc(100% + var(--u) * var(--pad-c) * 2); margin: calc(var(--u) * var(--pad-h) * -1) calc(var(--u) * var(--pad-c) * -1) 0; height: calc(var(--u) * 58); }
.fpc__photo--polaroid { width: calc(var(--u) * 42); height: calc(var(--u) * 50); transform: rotate(-2.5deg); }
.fpc__annonce { margin: 0; font-size: calc(var(--u) * 4.3 * var(--fp-kt)); line-height: 1.2; max-width: calc(var(--u) * 72); }
.fpc__invitation { margin: 0; font-size: calc(var(--u) * 4.3 * var(--fp-kt)); line-height: calc(1.25 * var(--fp-lh)); max-width: calc(var(--u) * 66); }
.fpc__lieu { display: flex; flex-direction: column; align-items: inherit; gap: calc(var(--u) * 0.3); max-width: calc(var(--u) * 74); }
.fpc__adresse { font-size: calc(var(--u) * 3.5 * var(--fp-kt)); line-height: 1.25; }
.fpc__citation { margin: 0; font-size: calc(var(--u) * 3.2 * var(--fp-kt)); line-height: 1.3; max-width: calc(var(--u) * 64); text-wrap: balance; }
.fpc__citation .fp-pc { display: block; font-size: calc(var(--u) * 1.9); margin-top: calc(var(--u) * 0.8); }

/* Paysage : deux volets séparés d'un filet vertical */
.fp-format--paysage .fpc__corps { display: grid; grid-template-columns: 1fr 1fr; gap: 0; align-items: stretch; }
.fp-format--paysage .fpc__volet { display: flex; flex-direction: column; align-items: center; justify-content: space-evenly; gap: calc(var(--u) * 1.6); padding: 0 calc(var(--u) * 4); }
.fp-format--paysage .fpc__volet--b { border-left: calc(var(--u) * 0.14) solid color-mix(in srgb, currentColor 35%, transparent); }
/* Carré : un peu plus serré */
.fp-format--carre .fpc__corps { gap: calc(var(--u) * 1); }
</style>
