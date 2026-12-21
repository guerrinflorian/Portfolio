<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Recto « Arche » : une fenêtre en plein cintre, photo ou monogramme, sous laquelle se déroule l'annonce.
import type { FairePart, FairePartCompose } from '~/composables/mariage/useFairePart'

const props = defineProps<{ fp: FairePart; c: FairePartCompose; peinture: string }>()
const lMono = computed(() => (props.fp.monogramme.style === 'aucun' ? 'entrelace' : props.fp.monogramme.style))
</script>

<template>
  <div class="fpa">
    <div class="fpa__fenetre">
      <FairePartPhoto v-if="fp.images.photo" :image="fp.images.photo" forme="arche" :filtre="fp.photo.filtre" :ratio="1.22" />
      <template v-else>
        <svg class="fpa__arche" viewBox="0 0 60 73.2" preserveAspectRatio="none" aria-hidden="true" fill="none" :stroke="peinture !== 'currentColor' ? peinture : 'var(--fp-orne)'">
          <path d="M.6 72.6V30A29.4 29.4 0 0 1 59.4 30V72.6Z" stroke-width="0.35" :fill="'color-mix(in srgb, var(--fp-orne) 9%, transparent)'" />
          <path d="M2.4 70.8V30A27.6 27.6 0 0 1 57.6 30V70.8Z" stroke-width="0.15" />
        </svg>
        <div class="fpa__mono"><FairePartMonogramme :fp="fp" :c="c" :peinture="peinture" :variante="lMono" /></div>
      </template>
    </div>
    <div class="fpa__texte">
      <p v-if="c.annonce" class="fpa__annonce fp-it">{{ c.annonce }}</p>
      <FairePartNoms :fp="fp" :c="c" disposition="ligne" />
      <p v-if="c.invitation" class="fpa__invitation fp-it">{{ c.invitation }}</p>
      <FairePartDateBloc :fp="fp" :c="c" />
      <span v-if="fp.afficher.lieu" class="fp-pc fpa__lieu" :class="{ 'fp-inconnu': !c.lieu.connu }">{{ c.lieu.nom }}</span>
    </div>
  </div>
</template>

<style scoped>
.fpa { position: absolute; inset: 0; }
.fpa__fenetre { position: absolute; left: 50%; top: calc(var(--u) * 11); width: calc(var(--u) * 56); height: calc(var(--u) * 68.3); transform: translateX(-50%); }
.fpa__arche { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.fpa__mono { position: absolute; left: 18%; right: 18%; top: 30%; --fp-mono: 34; }
.fpa__texte { position: absolute; left: calc(var(--u) * 9); right: calc(var(--u) * 9); top: calc(var(--u) * 84); bottom: calc(var(--u) * 10); display: flex; flex-direction: column; align-items: center; justify-content: space-between; }
.fpa__annonce { margin: 0; font-size: calc(var(--u) * 3.8 * var(--fp-kt)); }
.fpa__invitation { margin: 0; font-size: calc(var(--u) * 3.9 * var(--fp-kt)); }
.fpa__lieu { font-size: calc(var(--u) * 2.2); }
.fp-format--paysage .fpa__fenetre { left: calc(var(--u) * 30); top: calc(var(--u) * 8); width: calc(var(--u) * 44); height: calc(var(--u) * 53.7); }
.fp-format--paysage .fpa__texte { left: calc(var(--u) * 60); right: calc(var(--u) * 7); top: calc(var(--u) * 10); bottom: calc(var(--u) * 10); }
.fp-format--carre .fpa__fenetre { top: calc(var(--u) * 8); width: calc(var(--u) * 46); height: calc(var(--u) * 56); }
.fp-format--carre .fpa__texte { top: calc(var(--u) * 68); bottom: calc(var(--u) * 7); }
.fp-format--allonge .fpa__fenetre { top: calc(var(--u) * 14); width: calc(var(--u) * 70); height: calc(var(--u) * 85.4); }
.fp-format--allonge .fpa__texte { top: calc(var(--u) * 108); bottom: calc(var(--u) * 14); }
</style>
