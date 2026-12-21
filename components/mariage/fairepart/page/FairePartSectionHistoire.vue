<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Page invité · notre histoire : frise verticale de dates, chaque étape avec un petit texte et, au choix, une photo.
// Téléphone : la frise court à gauche ; grand écran : les étapes alternent de part et d'autre.
import { typo, type FairePart } from '~/composables/mariage/useFairePart'

const props = defineProps<{ fp: FairePart }>()
const emit = defineEmits<{ voir: [pUrl: string] }>()
const lS = computed(() => props.fp.page.histoire)
const lEtapes = computed(() => lS.value.etapes.filter((pE) => pE.titre.trim() || pE.texte.trim() || pE.image))
</script>

<template>
  <section class="fpp-section fpp-section--large fph">
    <p class="fpp-surtitre">Il était une fois</p>
    <h2 class="fpp-titre">{{ lS.titre }}</h2>
    <p v-if="lS.intro" class="fpp-chapeau">{{ typo(lS.intro) }}</p>
    <ol class="fph__frise">
      <li v-for="(lE, lI) in lEtapes" :key="lE.id" class="fph__etape" :class="{ 'fph__etape--droite': lI % 2 === 1 }">
        <span class="fph__repere" aria-hidden="true" />
        <div class="fph__contenu">
          <p v-if="lE.date" class="fph__date">{{ lE.date }}</p>
          <h3 v-if="lE.titre" class="fph__titre">{{ typo(lE.titre) }}</h3>
          <p v-if="lE.texte" class="fph__texte">{{ typo(lE.texte) }}</p>
          <button v-if="lE.image" type="button" class="fph__photo" :aria-label="`Agrandir la photo : ${lE.titre || lE.date}`" @click="emit('voir', lE.image.url)">
            <img :src="lE.image.url" alt="" loading="lazy" decoding="async" :width="lE.image.largeur || undefined" :height="lE.image.hauteur || undefined" :style="{ objectPosition: `${lE.image.x ?? 50}% ${lE.image.y ?? 50}%` }">
          </button>
        </div>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.fph__frise { list-style: none; margin: 34px 0 0; padding: 0; position: relative; }
.fph__frise::before { content: ''; position: absolute; left: 7px; top: 6px; bottom: 6px; width: 1px; background: var(--lin-fonce); }
.fph__etape { position: relative; padding: 0 0 34px 38px; }
.fph__etape:last-child { padding-bottom: 0; }
.fph__repere { position: absolute; left: 3px; top: 5px; width: 9px; height: 9px; transform: rotate(45deg); background: var(--papier); border: 1px solid var(--sauge-fonce); }
.fph__date { margin: 0; font-size: 11px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: var(--sauge-fonce); }
.fph__titre { margin: 4px 0 0; font-family: var(--f-titre); font-style: italic; font-weight: 500; font-size: 25px; line-height: 1.15; }
.fph__texte { margin: 6px 0 0; font-size: 15px; line-height: 1.6; color: var(--encre); white-space: pre-line; }
.fph__photo { display: block; margin-top: 14px; padding: 7px 7px 22px; width: min(100%, 300px); background: var(--papier-clair); border: 1px solid var(--lin); box-shadow: var(--ombre-feuillet); transform: rotate(-1.2deg); cursor: zoom-in; }
.fph__etape--droite .fph__photo { transform: rotate(1deg); }
.fph__photo img { display: block; width: 100%; height: auto; aspect-ratio: 4 / 3; object-fit: cover; background: var(--papier-fonce); }

@container (min-width: 700px) {
  .fph__frise::before { left: 50%; }
  .fph__etape { width: 50%; padding: 0 44px 40px 0; text-align: right; }
  .fph__etape--droite { margin-left: 50%; padding: 0 0 40px 44px; text-align: left; }
  .fph__repere { left: auto; right: -5px; }
  .fph__etape--droite .fph__repere { left: -4px; right: auto; }
  .fph__photo { margin-left: auto; }
  .fph__etape--droite .fph__photo { margin-left: 0; }
}
</style>
