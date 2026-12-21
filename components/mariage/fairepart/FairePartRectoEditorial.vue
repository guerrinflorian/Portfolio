<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Recto « Éditorial » : photo posée comme un tirage, colonne de date en grands chiffres,
// texte ferré à gauche. Sans photo, un grand monogramme en italique prend sa place.
import type { FairePart, FairePartCompose } from '~/composables/mariage/useFairePart'

defineProps<{ fp: FairePart; c: FairePartCompose }>()
</script>

<template>
  <div class="fpe">
    <figure class="fpe__visuel">
      <img
        v-if="fp.images.photo" :src="fp.images.photo.url" alt="" class="fpe__photo"
        :style="{ objectPosition: `${fp.images.photo.x ?? 50}% ${fp.images.photo.y ?? 50}%` }"
      >
      <div v-else class="fpe__sans-photo">
        <img v-if="fp.images.ornement" :src="fp.images.ornement.url" alt="" class="fpe__ornement">
        <p v-else class="fpe__grand-mono" aria-hidden="true">
          <span>{{ c.monogramme[0] }}</span><i>&amp;</i><span>{{ c.monogramme[1] }}</span>
        </p>
      </div>
    </figure>
    <p class="fpe__marge fp-pc fp-pc--fin" aria-hidden="true">
      {{ c.date.connue ? c.date.chiffres : 'Faire-part de mariage' }}
    </p>

    <div class="fpe__bas">
      <div class="fpe__date" :class="{ 'fpe__date--inconnue': !c.date.connue }">
        <template v-if="c.date.connue">
          <span class="fpe__jj">{{ c.date.j }}</span>
          <span class="fpe__mm">{{ c.date.m }}</span>
          <span class="fpe__aa">{{ c.date.a }}</span>
        </template>
        <span v-else class="fp-it">Date<br>à venir</span>
      </div>
      <div class="fpe__texte">
        <p v-if="c.annonce" class="fpe__annonce fp-pc fp-pc--fin">{{ c.annonce }}</p>
        <h1 class="fpe__noms">
          <span class="fp-nom">{{ c.prenom1 }}<span v-if="fp.afficher.nomsDeFamille && c.nom1" class="fpe__nf">{{ c.nom1 }}</span></span>
          <span class="fp-nom"><i class="fpe__et">&amp;</i> {{ c.prenom2 }}<span v-if="fp.afficher.nomsDeFamille && c.nom2" class="fpe__nf">{{ c.nom2 }}</span></span>
        </h1>
        <p v-if="c.invitation" class="fpe__invitation fp-it">{{ c.invitation }}</p>
        <p class="fpe__quand">
          <template v-if="c.date.connue">
            <span class="fp-pc fp-pc--fin">{{ c.date.jour }} {{ c.date.ligne }}<template v-if="c.heureCourte && fp.afficher.heure"> · {{ c.heureCourte }}</template></span>
          </template>
          <span v-if="fp.afficher.lieu" class="fpe__lieu" :class="{ 'fp-inconnu': !c.lieu.connu }">{{ c.lieu.nom }}<template v-if="c.lieu.adresse">, {{ c.lieu.adresse }}</template></span>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fpe { position: absolute; inset: 0; text-align: left; }
.fpe__visuel { position: absolute; left: 6.5cqw; right: 15cqw; top: 6.5cqw; height: 76cqw; margin: 0; overflow: hidden; }
.fpe__photo { display: block; width: 100%; height: 100%; object-fit: cover; }
.fpe__sans-photo {
  position: absolute; inset: 0; display: grid; place-items: center;
  border: 0.16cqw solid currentColor; border-color: color-mix(in srgb, currentColor 45%, transparent);
}
.fpe__sans-photo::after { content: ''; position: absolute; inset: 1.4cqw; border: 0.1cqw solid color-mix(in srgb, currentColor 30%, transparent); }
.fpe__ornement { max-width: 70%; max-height: 70%; }
.fpe__grand-mono { margin: 0; font-style: italic; font-weight: 400; font-size: 30cqw; line-height: 0.8; letter-spacing: -0.02em; display: flex; align-items: baseline; }
.fpe__grand-mono i { font-size: 13cqw; color: var(--fp-orne); margin: 0 1cqw; transform: translateY(-4cqw); }
.fpe__grand-mono span:last-child { transform: translateY(5cqw); }
/* Texte courant le long du bord droit, comme une légende de magazine */
.fpe__marge {
  position: absolute; right: 6.4cqw; top: 6.5cqw; height: 76cqw; margin: 0;
  writing-mode: vertical-rl; text-align: right; font-size: 2.1cqw; opacity: 0.75;
}

.fpe__bas { position: absolute; left: 6.5cqw; right: 6.5cqw; top: 89cqw; bottom: 7cqw; display: grid; grid-template-columns: 21cqw 1fr; gap: 0 5cqw; }
.fpe__date { display: flex; flex-direction: column; align-items: flex-start; border-right: 0.14cqw solid color-mix(in srgb, currentColor 45%, transparent); padding-right: 3cqw; font-variant-numeric: lining-nums; }
.fpe__jj { font-size: 15cqw; line-height: 0.82; font-weight: 500; letter-spacing: -0.02em; }
.fpe__mm { font-size: 15cqw; line-height: 0.82; font-weight: 400; font-style: italic; color: var(--fp-orne); }
.fpe__aa { font-size: 3.2cqw; letter-spacing: 0.3em; margin-top: 2.4cqw; font-weight: 500; }
.fpe__date--inconnue { justify-content: flex-start; font-size: 6cqw; line-height: 1.05; }
.fpe__texte { display: flex; flex-direction: column; min-width: 0; }
.fpe__annonce { margin: 0 0 1.6cqw; font-size: 2.1cqw; line-height: 1.5; }
.fpe__noms { margin: 0; font-weight: inherit; font-size: inherit; }
.fpe__noms .fp-nom { font-size: calc(9.6cqw * var(--fp-k)); line-height: 1.08; }
.fp-police--capitales .fpe__noms .fp-nom { font-size: calc(6.2cqw * var(--fp-k)); }
.fpe__et { font-family: 'Cormorant Garamond', serif; font-size: 0.6em; color: var(--fp-orne); font-weight: 400; text-transform: none; letter-spacing: 0; }
.fpe__nf { font-family: 'Cormorant Garamond', serif; font-size: 1.9cqw; letter-spacing: 0.3em; margin-left: 2cqw; text-transform: uppercase; font-weight: 500; opacity: 0.8; vertical-align: middle; font-style: normal; }
.fpe__invitation { margin: 1.4cqw 0 0; font-size: 3.7cqw; line-height: 1.25; }
.fpe__quand { margin: auto 0 0; display: flex; flex-direction: column; gap: 0.6cqw; }
.fpe__quand .fp-pc { font-size: 2.1cqw; }
.fpe__lieu { font-size: 3.3cqw; line-height: 1.25; font-style: italic; }
</style>
