<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Page invité · liste de mariage ou cagnotte : un mot, puis des liens présentés comme des étiquettes.
import { typo, type FairePart } from '~/composables/mariage/useFairePart'

const props = defineProps<{ fp: FairePart }>()
const lS = computed(() => props.fp.page.liste)
const lLiens = computed(() => lS.value.liens.filter((pL) => pL.nom.trim()))
</script>

<template>
  <section class="fpp-section fpl">
    <p class="fpp-surtitre">Si le cœur vous en dit</p>
    <h2 class="fpp-titre">{{ lS.titre }}</h2>
    <p v-if="lS.texte" class="fpp-chapeau">{{ typo(lS.texte) }}</p>
    <ul v-if="lLiens.length" class="fpl__liens">
      <li v-for="lL in lLiens" :key="lL.id">
        <component :is="lL.url ? 'a' : 'div'" :href="lL.url || undefined" :target="lL.url ? '_blank' : undefined" :rel="lL.url ? 'noopener' : undefined" class="fpl__etiquette">
          <span class="fpl__oeillet" aria-hidden="true" />
          <span class="fpl__nom">{{ lL.nom }}</span>
          <span v-if="lL.detail" class="fpl__detail">{{ lL.detail }}</span>
          <span v-if="lL.url" class="fpl__aller">Ouvrir <MIcone nom="fleche" :taille="14" /></span>
        </component>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.fpl__liens { list-style: none; margin: 28px auto 0; padding: 0; display: flex; flex-direction: column; gap: 14px; max-width: 420px; }
.fpl__etiquette {
  position: relative; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 18px 24px 16px 40px;
  background: var(--kraft); color: var(--encre); text-decoration: none; text-align: center;
  clip-path: polygon(20px 0, 100% 0, 100% 100%, 20px 100%, 0 50%);
  transition: transform var(--transition);
}
a.fpl__etiquette:hover { transform: translateX(3px); }
.fpl__oeillet { position: absolute; left: 14px; top: 50%; width: 9px; height: 9px; margin-top: -4.5px; border-radius: 50%; background: var(--papier); box-shadow: inset 0 0 0 1.5px var(--lin-fonce); }
.fpl__nom { font-family: var(--f-titre); font-style: italic; font-size: 23px; line-height: 1.15; }
.fpl__detail { font-size: 13.5px; color: var(--terre); }
.fpl__aller { margin-top: 6px; display: inline-flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 500; letter-spacing: 0.16em; text-transform: uppercase; color: var(--brun); }
</style>
