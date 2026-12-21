<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Recto « Rétro » : carte postale d'autrefois — en-tête « Carte postale », timbre dentelé au dessin
// de la bibliothèque, oblitération datée, correspondance à la plume et lignes d'adresse.
// En paysage, la vraie disposition : correspondance à gauche, adresse à droite.
import type { FairePart, FairePartCompose } from '~/composables/mariage/useFairePart'
import { vignetteMotif } from '~/composables/mariage/useFairePartMotifs'

const props = defineProps<{ fp: FairePart; c: FairePartCompose; peinture: string }>()
const lPeint = computed(() => (props.peinture !== 'currentColor' ? props.peinture : 'var(--fp-orne)'))
const lDessin = computed(() => vignetteMotif(props.fp.ornements[0]?.motif ?? 'colombe'))
const lCachet = computed(() => (props.c.date.connue ? `${props.c.date.j}·${props.c.date.m}·${props.c.date.a.slice(2)}` : 'F & L'))
const lVille = computed(() => props.c.lieu.ville || (props.c.lieu.connu ? props.c.lieu.nom : 'Moselle'))
</script>

<template>
  <div class="fpp">
    <header class="fpp__tete">
      <span class="fp-pc fp-pc--fin">Carte postale</span>
      <span class="fpp__sous fp-it"><span>Correspondance</span><span>Adresse</span></span>
    </header>

    <div class="fpp__timbre" aria-hidden="true">
      <div class="fpp__timbre-papier">
        <svg :viewBox="lDessin.vue" class="fpp__timbre-dessin"><FairePartDessin :groupes="lDessin.groupes" :peinture="lPeint" :trait="0.9" /></svg>
        <span class="fpp__timbre-valeur">{{ c.monogramme[0] }} &amp; {{ c.monogramme[1] }}</span>
      </div>
    </div>
    <svg class="fpp__oblit" viewBox="0 0 140 70" aria-hidden="true" fill="none" stroke="currentColor">
      <circle cx="36" cy="35" r="27" stroke-width="1.1" /><circle cx="36" cy="35" r="20" stroke-width="0.5" />
      <path v-for="lI in 5" :key="lI" :d="`M66 ${17 + lI * 6}q9 -4 18 0t18 0t18 0t18 0`" stroke-width="1" />
      <text x="36" y="32" text-anchor="middle" class="fpp__oblit-t" fill="currentColor" stroke="none">{{ lVille.toUpperCase().slice(0, 14) }}</text>
      <text x="36" y="44" text-anchor="middle" class="fpp__oblit-d" fill="currentColor" stroke="none">{{ lCachet }}</text>
    </svg>

    <div class="fpp__corps">
      <div class="fpp__mot">
        <p v-if="c.annonce" class="fpp__annonce fp-it">{{ c.annonce }},</p>
        <h1 class="fpp__noms fp-dorable">{{ c.prenom1 }} <i>&amp;</i> {{ c.prenom2 }}</h1>
        <p v-if="c.invitation" class="fpp__invitation fp-it">{{ c.invitation }}</p>
        <FairePartDateBloc :fp="fp" :c="c" variante="ligne" class="fpp__date" />
      </div>
      <div class="fpp__adresse">
        <p class="fpp__ligne fpp__ligne--script">À nos invités</p>
        <p class="fpp__ligne fp-pc" :class="{ 'fp-inconnu': !c.lieu.connu }">{{ fp.afficher.lieu ? c.lieu.nom : '' }}</p>
        <p class="fpp__ligne fp-pc fp-pc--fin">{{ fp.afficher.lieu ? (c.lieu.adresse || ' ') : ' ' }}</p>
        <p class="fpp__ligne fp-pc fp-pc--fin">France</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fpp { position: absolute; inset: calc(var(--u) * 6.5); text-align: left; }
.fpp__tete { display: flex; flex-direction: column; align-items: center; border-bottom: calc(var(--u) * 0.14) solid color-mix(in srgb, currentColor 50%, transparent); padding-bottom: calc(var(--u) * 1); }
.fpp__tete .fp-pc { font-size: calc(var(--u) * 3); letter-spacing: 0.5em; margin-right: -0.5em; }
.fpp__sous { display: flex; justify-content: space-between; width: 100%; font-size: calc(var(--u) * 2.2); opacity: 0.7; margin-top: calc(var(--u) * 0.6); }
.fpp__timbre { position: absolute; right: 0; top: calc(var(--u) * 12); width: calc(var(--u) * 23); height: calc(var(--u) * 28); padding: calc(var(--u) * 1); background: radial-gradient(circle at calc(var(--u) * 1) calc(var(--u) * 1), transparent calc(var(--u) * 0.7), #fbf8f1 calc(var(--u) * 0.75)) calc(var(--u) * -1) calc(var(--u) * -1) / calc(var(--u) * 2) calc(var(--u) * 2); filter: drop-shadow(0 calc(var(--u) * 0.15) calc(var(--u) * 0.2) rgba(40, 28, 18, 0.25)); transform: rotate(2deg); }
.fpp__timbre-papier { width: 100%; height: 100%; border: calc(var(--u) * 0.12) solid var(--fp-orne); display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: calc(var(--u) * 1.5) calc(var(--u) * 1); background: color-mix(in srgb, var(--fp-orne) 8%, #fbf8f1); }
.fpp__timbre-dessin { width: 100%; flex: 1; min-height: 0; }
.fpp__timbre-valeur { font-family: var(--fp-f-caps); font-size: calc(var(--u) * 2.2); letter-spacing: 0.2em; color: var(--fp-orne); }
.fpp__oblit { position: absolute; right: calc(var(--u) * 10); top: calc(var(--u) * 26); width: calc(var(--u) * 44); opacity: 0.55; transform: rotate(-8deg); color: var(--fp-encre); }
.fpp__oblit-t { font-family: var(--fp-f-caps); font-size: 6.4px; letter-spacing: 1px; }
.fpp__oblit-d { font-family: var(--fp-f-caps); font-size: 7.5px; letter-spacing: 0.5px; }
.fpp__corps { position: absolute; left: 0; right: 0; top: calc(var(--u) * 46); bottom: 0; display: flex; flex-direction: column; justify-content: space-between; }
.fpp__mot { display: flex; flex-direction: column; gap: calc(var(--u) * 1); }
.fpp__annonce { margin: 0; font-size: calc(var(--u) * 4 * var(--fp-kt)); }
.fpp__noms { margin: 0; font-family: var(--fp-f-script); font-weight: 400; font-size: calc(var(--u) * 11 * var(--fp-k)); line-height: 1.1; }
.fpp__noms i { font-style: normal; color: var(--fp-orne); font-size: 0.75em; }
.fp-noms--capitales .fpp__noms, .fp-noms--romaine .fpp__noms { font-family: var(--fp-f-texte); font-style: italic; font-size: calc(var(--u) * 9 * var(--fp-k)); }
.fpp__invitation { margin: 0; font-size: calc(var(--u) * 4 * var(--fp-kt)); }
.fpp__date { align-items: flex-start; }
.fpp__adresse { display: flex; flex-direction: column; margin-left: calc(var(--u) * 16); }
.fpp__ligne { margin: 0; min-height: calc(var(--u) * 6.6); display: flex; align-items: flex-end; padding-bottom: calc(var(--u) * 0.6); border-bottom: calc(var(--u) * 0.12) dotted color-mix(in srgb, currentColor 60%, transparent); font-size: calc(var(--u) * 2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fpp__ligne--script { font-family: var(--fp-f-script); font-size: calc(var(--u) * 5.4); text-transform: none; letter-spacing: 0; }
/* Paysage : correspondance | adresse */
.fp-format--paysage .fpp__corps { top: calc(var(--u) * 14); flex-direction: row; gap: calc(var(--u) * 6); }
.fp-format--paysage .fpp__mot { flex: 1; justify-content: center; padding-right: calc(var(--u) * 6); border-right: calc(var(--u) * 0.14) solid color-mix(in srgb, currentColor 50%, transparent); }
.fp-format--paysage .fpp__adresse { flex: 1; margin: auto 0 calc(var(--u) * 4); }
.fp-format--paysage .fpp__oblit { right: calc(var(--u) * 28); top: calc(var(--u) * 14); width: calc(var(--u) * 40); }
</style>
