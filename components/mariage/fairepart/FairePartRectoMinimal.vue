<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Recto « Minimal moderne » : prénoms en capitales massives ferrées à gauche, un seul filet,
// la date en grands chiffres en pied. Aucune fioriture : la typographie fait tout.
import type { FairePart, FairePartCompose } from '~/composables/mariage/useFairePart'

defineProps<{ fp: FairePart; c: FairePartCompose; peinture: string }>()
</script>

<template>
  <div class="fpmi">
    <p v-if="c.annonce" class="fpmi__annonce fp-pc fp-pc--fin">{{ c.annonce }}</p>
    <h1 class="fpmi__noms fp-dorable">
      <span>{{ c.prenom1 }}</span>
      <span><i>&amp;</i>{{ c.prenom2 }}</span>
    </h1>
    <p v-if="c.invitation" class="fpmi__invitation fp-it">{{ c.invitation }}</p>
    <div class="fpmi__pied">
      <div class="fpmi__date">
        <template v-if="c.date.connue"><span class="fpmi__chiffres">{{ c.date.j }}.{{ c.date.m }}.{{ c.date.a.slice(2) }}</span><span class="fp-pc fp-pc--fin">{{ c.date.jour }}<template v-if="c.heureCourte && fp.afficher.heure"> · {{ c.heureCourte }}</template></span></template>
        <span v-else class="fpmi__chiffres fp-inconnu">À venir</span>
      </div>
      <div v-if="fp.afficher.lieu" class="fpmi__lieu">
        <span class="fp-pc" :class="{ 'fp-inconnu': !c.lieu.connu }">{{ c.lieu.nom }}</span>
        <span v-if="c.lieu.ville" class="fp-pc fp-pc--fin">{{ c.lieu.ville }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fpmi { position: absolute; inset: calc(var(--u) * 9) calc(var(--u) * 8.5) calc(var(--u) * 8); display: flex; flex-direction: column; text-align: left; }
.fpmi__annonce { margin: 0; font-size: calc(var(--u) * 2); max-width: calc(var(--u) * 60); }
.fpmi__noms {
  margin: auto 0 0; display: flex; flex-direction: column; font-family: var(--fp-f-caps); font-weight: 400; text-transform: uppercase;
  font-size: calc(var(--u) * 13.5 * var(--fp-k)); line-height: calc(0.92 * var(--fp-lh)); letter-spacing: calc(0.01em * var(--fp-track));
  margin-left: calc(var(--u) * -0.8); word-break: break-word;
}
.fpmi__noms i { font-family: var(--fp-f-texte); font-style: italic; text-transform: none; font-size: 0.62em; color: var(--fp-orne); margin-right: 0.12em; vertical-align: 0.12em; }
.fpmi__invitation { margin: calc(var(--u) * 4) 0 auto; font-size: calc(var(--u) * 4.2 * var(--fp-kt)); max-width: calc(var(--u) * 58); line-height: 1.25; }
.fpmi__pied { display: grid; grid-template-columns: auto 1fr; gap: calc(var(--u) * 5); align-items: end; border-top: calc(var(--u) * 0.18) solid currentColor; padding-top: calc(var(--u) * 3); }
.fpmi__date { display: flex; flex-direction: column; gap: calc(var(--u) * 0.6); }
.fpmi__chiffres { font-family: var(--fp-f-caps); font-size: calc(var(--u) * 9); line-height: 0.9; font-variant-numeric: lining-nums; letter-spacing: -0.01em; }
.fpmi__lieu { display: flex; flex-direction: column; align-items: flex-end; text-align: right; gap: calc(var(--u) * 0.4); }
.fpmi__lieu .fp-pc { font-size: calc(var(--u) * 2.1); }
.fp-format--paysage .fpmi__noms { font-size: calc(var(--u) * 12 * var(--fp-k)); }
</style>
