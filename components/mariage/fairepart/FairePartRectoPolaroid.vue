<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Recto « Polaroid » : un instantané un peu de travers, tenu par un morceau de washi tape,
// légende écrite à la main dans la marge. Sans photo : un aplat d'accent et le monogramme.
import type { FairePart, FairePartCompose } from '~/composables/mariage/useFairePart'

defineProps<{ fp: FairePart; c: FairePartCompose; peinture: string }>()
</script>

<template>
  <div class="fpo">
    <div class="fpo__instantane">
      <span class="fpo__washi" aria-hidden="true" />
      <div class="fpo__photo">
        <FairePartPhoto v-if="fp.images.photo" :image="fp.images.photo" forme="rectangle" :filtre="fp.photo.filtre" />
        <div v-else class="fpo__vide"><FairePartMonogramme :fp="fp" :c="c" :peinture="peinture" variante="entrelace" /></div>
      </div>
      <p class="fpo__legende">{{ c.prenom1 }} &amp; {{ c.prenom2 }}</p>
    </div>
    <div class="fpo__texte">
      <p v-if="c.annonce" class="fpo__annonce fp-it">{{ c.annonce }}</p>
      <p v-if="c.invitation" class="fpo__invitation fp-it">{{ c.invitation }}</p>
      <FairePartDateBloc :fp="fp" :c="c" variante="ligne" />
      <span v-if="fp.afficher.lieu" class="fp-pc fp-pc--fin fpo__lieu" :class="{ 'fp-inconnu': !c.lieu.connu }">{{ c.lieu.nom }}<template v-if="c.lieu.ville"> · {{ c.lieu.ville }}</template></span>
    </div>
  </div>
</template>

<style scoped>
.fpo { position: absolute; inset: 0; }
.fpo__instantane {
  position: absolute; left: 50%; top: calc(var(--u) * 10); width: calc(var(--u) * 66); transform: translateX(-50%) rotate(-3deg);
  background: #fdfcf8; padding: calc(var(--u) * 3) calc(var(--u) * 3) 0;
  box-shadow: 0 calc(var(--u) * 0.2) calc(var(--u) * 0.4) rgba(40, 28, 18, 0.18), 0 calc(var(--u) * 1.6) calc(var(--u) * 3) calc(var(--u) * -1) rgba(40, 28, 18, 0.28);
}
.fpo__washi { position: absolute; left: 50%; top: calc(var(--u) * -3); width: calc(var(--u) * 24); height: calc(var(--u) * 6); transform: translateX(-50%) rotate(5deg); background: color-mix(in srgb, var(--fp-orne) 38%, transparent); clip-path: polygon(2% 8%, 98% 0, 100% 90%, 96% 100%, 0 96%, 3% 50%); }
.fpo__photo { width: 100%; aspect-ratio: 1; }
.fpo__vide { width: 100%; height: 100%; background: color-mix(in srgb, var(--fp-orne) 16%, #fdfcf8); display: grid; place-items: center; --fp-mono: 40; }
.fpo__vide > * { width: 62%; }
.fpo__legende { margin: 0; height: calc(var(--u) * 14); display: grid; place-items: center; font-family: var(--fp-f-script); font-size: calc(var(--u) * 7 * var(--fp-k)); color: #3a2c21; white-space: nowrap; }
.fpo__texte { position: absolute; left: calc(var(--u) * 8); right: calc(var(--u) * 8); top: calc(var(--u) * 98); bottom: calc(var(--u) * 8); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: calc(var(--u) * 1.8); }
.fpo__annonce { margin: 0; font-size: calc(var(--u) * 3.6 * var(--fp-kt)); }
.fpo__invitation { margin: 0; font-size: calc(var(--u) * 4.2 * var(--fp-kt)); line-height: 1.2; }
.fpo__lieu { font-size: calc(var(--u) * 2.05); }
.fp-format--paysage .fpo__instantane { left: calc(var(--u) * 34); top: 50%; width: calc(var(--u) * 50); transform: translate(-50%, -50%) rotate(-3deg); }
.fp-format--paysage .fpo__texte { left: calc(var(--u) * 66); right: calc(var(--u) * 7); top: calc(var(--u) * 10); bottom: calc(var(--u) * 10); }
.fp-format--carre .fpo__instantane { width: calc(var(--u) * 54); top: calc(var(--u) * 7); }
.fp-format--carre .fpo__texte { top: calc(var(--u) * 80); }
.fp-format--allonge .fpo__texte { top: calc(var(--u) * 128); bottom: calc(var(--u) * 24); }
.fp-format--allonge .fpo__instantane { top: calc(var(--u) * 24); width: calc(var(--u) * 80); }
.fp-format--allonge .fpo__texte { bottom: calc(var(--u) * 14); }
</style>
