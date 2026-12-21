<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Page invité · galerie : mosaïque, tirages éparpillés (polaroïds) ou bande à faire défiler.
// Images chargées paresseusement ; un toucher ouvre la visionneuse.
import { typo, type FairePart } from '~/composables/mariage/useFairePart'

const props = defineProps<{ fp: FairePart }>()
const emit = defineEmits<{ voir: [pIndex: number] }>()
const lS = computed(() => props.fp.page.galerie)
// Rotation légère et stable des tirages
const rotation = (pI: number) => [-2.2, 1.6, -0.8, 2.4, -1.6, 0.9][pI % 6]
</script>

<template>
  <section class="fpp-section fpp-section--large fpg">
    <p class="fpp-surtitre">En images</p>
    <h2 class="fpp-titre">{{ lS.titre }}</h2>
    <p v-if="lS.texte" class="fpp-chapeau">{{ typo(lS.texte) }}</p>
    <p v-if="!lS.images.length" class="fpp-chapeau">Les photos arrivent bientôt.</p>

    <ul v-else class="fpg__liste" :class="`fpg__liste--${lS.disposition}`">
      <li v-for="(lI, lN) in lS.images" :key="lI.id || lI.url" class="fpg__case" :style="lS.disposition === 'polaroids' ? { '--r': `${rotation(lN)}deg` } : undefined">
        <button type="button" class="fpg__bouton" :aria-label="`Agrandir la photo ${lN + 1} sur ${lS.images.length}`" @click="emit('voir', lN)">
          <img
            :src="lI.url" alt="" loading="lazy" decoding="async" :width="lI.largeur || undefined" :height="lI.hauteur || undefined"
            :style="{ objectPosition: `${lI.x ?? 50}% ${lI.y ?? 50}%` }"
          >
        </button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.fpg__liste { list-style: none; margin: 30px 0 0; padding: 0; }
.fpg__bouton { display: block; width: 100%; height: 100%; padding: 0; border: 0; background: var(--papier-fonce); cursor: zoom-in; overflow: hidden; }
.fpg__bouton img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform 500ms cubic-bezier(0.2, 0.7, 0.2, 1); }
.fpg__bouton:hover img { transform: scale(1.025); }
.fpg__bouton:focus-visible { outline: 1.5px solid var(--brun); outline-offset: 3px; }

/* Mosaïque : une grande, puis un rythme irrégulier */
.fpg__liste--mosaique { display: grid; grid-template-columns: repeat(2, 1fr); grid-auto-rows: 120px; grid-auto-flow: dense; gap: 6px; }
.fpg__liste--mosaique .fpg__case:nth-child(3n + 1) { grid-column: span 2; grid-row: span 2; }
@container (min-width: 620px) {
  .fpg__liste--mosaique { grid-template-columns: repeat(4, 1fr); grid-auto-rows: 140px; gap: 8px; }
  .fpg__liste--mosaique .fpg__case:nth-child(3n + 1) { grid-column: auto; grid-row: auto; }
  .fpg__liste--mosaique .fpg__case:nth-child(5n + 1) { grid-column: span 2; grid-row: span 2; }
}

/* Tirages éparpillés */
.fpg__liste--polaroids { display: grid; grid-template-columns: repeat(2, 1fr); gap: 22px 16px; padding: 6px 4px; }
.fpg__liste--polaroids .fpg__case { padding: 7px 7px 26px; background: var(--papier-clair); border: 1px solid var(--lin); box-shadow: var(--ombre-feuillet); transform: rotate(var(--r)); }
.fpg__liste--polaroids .fpg__bouton { aspect-ratio: 1; }
@container (min-width: 620px) { .fpg__liste--polaroids { grid-template-columns: repeat(3, 1fr); gap: 30px 26px; } }

/* Bande à faire défiler */
.fpg__liste--bande { display: flex; gap: 10px; overflow-x: auto; scroll-snap-type: x mandatory; padding: 0 0 12px; margin-left: -20px; margin-right: -20px; padding-left: 20px; padding-right: 20px; scrollbar-width: thin; }
.fpg__liste--bande .fpg__case { flex: 0 0 78%; scroll-snap-align: center; aspect-ratio: 4 / 5; }
@container (min-width: 620px) { .fpg__liste--bande .fpg__case { flex-basis: 40%; } }
</style>
