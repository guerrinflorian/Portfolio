<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Recto « Éditorial » : photo posée comme un tirage, colonne de date en grands chiffres,
// texte ferré à gauche. Sans photo, un grand monogramme en italique prend sa place.
// En paysage : photo à gauche, texte à droite.
import type { FairePart, FairePartCompose } from '~/composables/mariage/useFairePart'

defineProps<{ fp: FairePart; c: FairePartCompose; peinture: string }>()
</script>

<template>
  <div class="fpe">
    <div class="fpe__visuel">
      <FairePartPhoto v-if="fp.images.photo" :image="fp.images.photo" :forme="fp.photo.forme === 'polaroid' ? 'rectangle' : fp.photo.forme" :filtre="fp.photo.filtre" :ratio="1.0" />
      <div v-else class="fpe__sans-photo">
        <img v-if="fp.images.ornement" :src="fp.images.ornement.url" alt="" class="fpe__ornement">
        <p v-else class="fpe__grand-mono fp-dorable" aria-hidden="true"><span>{{ c.monogramme[0] }}</span><i>&amp;</i><span>{{ c.monogramme[1] }}</span></p>
      </div>
    </div>
    <p class="fpe__marge fp-pc fp-pc--fin" aria-hidden="true">{{ c.date.connue ? c.date.chiffres : 'Faire-part de mariage' }}</p>

    <div class="fpe__bas">
      <div class="fpe__date" :class="{ 'fpe__date--inconnue': !c.date.connue }">
        <template v-if="c.date.connue"><span class="fpe__jj fp-dorable">{{ c.date.j }}</span><span class="fpe__mm">{{ c.date.m }}</span><span class="fpe__aa">{{ c.date.a }}</span></template>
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
          <span v-if="c.date.connue" class="fp-pc fp-pc--fin">{{ c.date.jour }} {{ c.date.ligne }}<template v-if="c.heureCourte && fp.afficher.heure"> · {{ c.heureCourte }}</template></span>
          <span v-if="fp.afficher.lieu" class="fpe__lieu" :class="{ 'fp-inconnu': !c.lieu.connu }">{{ c.lieu.nom }}<template v-if="c.lieu.ville">, {{ c.lieu.ville }}</template></span>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fpe { position: absolute; inset: 0; text-align: left; }
.fpe__visuel { position: absolute; left: calc(var(--u) * 6.5); right: calc(var(--u) * 15); top: calc(var(--u) * 6.5); height: calc(var(--u) * 76); }
.fpe__sans-photo { position: absolute; inset: 0; display: grid; place-items: center; border: calc(var(--u) * 0.16) solid color-mix(in srgb, currentColor 45%, transparent); }
.fpe__sans-photo::after { content: ''; position: absolute; inset: calc(var(--u) * 1.4); border: calc(var(--u) * 0.1) solid color-mix(in srgb, currentColor 30%, transparent); }
.fpe__ornement { max-width: 70%; max-height: 70%; }
.fpe__grand-mono { margin: 0; font-family: var(--fp-f-texte); font-style: italic; font-weight: 400; font-size: calc(var(--u) * 30); line-height: 0.8; letter-spacing: -0.02em; display: flex; align-items: baseline; }
.fpe__grand-mono i { font-size: calc(var(--u) * 13); color: var(--fp-orne); margin: 0 calc(var(--u) * 1); transform: translateY(calc(var(--u) * -4)); }
.fpe__grand-mono span:last-child { transform: translateY(calc(var(--u) * 5)); }
.fpe__marge { position: absolute; right: calc(var(--u) * 6.4); top: calc(var(--u) * 6.5); height: calc(var(--u) * 76); margin: 0; writing-mode: vertical-rl; text-align: right; font-size: calc(var(--u) * 2.1); opacity: 0.75; }
.fpe__bas { position: absolute; left: calc(var(--u) * 6.5); right: calc(var(--u) * 6.5); top: calc(var(--u) * 89); bottom: calc(var(--u) * 7); display: grid; grid-template-columns: calc(var(--u) * 21) 1fr; gap: 0 calc(var(--u) * 5); }
.fpe__date { display: flex; flex-direction: column; align-items: flex-start; border-right: calc(var(--u) * 0.14) solid color-mix(in srgb, currentColor 45%, transparent); padding-right: calc(var(--u) * 3); font-variant-numeric: lining-nums; font-family: var(--fp-f-texte); }
.fpe__jj { font-size: calc(var(--u) * 15); line-height: 0.82; font-weight: 500; letter-spacing: -0.02em; }
.fpe__mm { font-size: calc(var(--u) * 15); line-height: 0.82; font-weight: 400; font-style: italic; color: var(--fp-orne); }
.fpe__aa { font-family: var(--fp-f-caps); font-size: calc(var(--u) * 3.2); letter-spacing: 0.3em; margin-top: calc(var(--u) * 2.4); font-weight: 500; }
.fpe__date--inconnue { font-size: calc(var(--u) * 6); line-height: 1.05; }
.fpe__texte { display: flex; flex-direction: column; min-width: 0; }
.fpe__annonce { margin: 0 0 calc(var(--u) * 1.6); font-size: calc(var(--u) * 2.1); }
.fpe__noms { margin: 0; font-weight: inherit; font-size: inherit; }
.fpe__noms .fp-nom { font-size: calc(var(--u) * 9.6 * var(--fp-k)); line-height: 1.08; }
.fp-noms--capitales .fpe__noms .fp-nom { font-size: calc(var(--u) * 6.2 * var(--fp-k)); }
.fpe__et { font-family: var(--fp-f-texte); font-size: 0.6em; color: var(--fp-orne); font-weight: 400; text-transform: none; letter-spacing: 0; }
.fpe__nf { font-family: var(--fp-f-caps); font-size: calc(var(--u) * 1.9); letter-spacing: 0.3em; margin-left: calc(var(--u) * 2); text-transform: uppercase; font-weight: 500; opacity: 0.8; vertical-align: middle; font-style: normal; }
.fpe__invitation { margin: calc(var(--u) * 1.4) 0 0; font-size: calc(var(--u) * 3.7 * var(--fp-kt)); line-height: 1.25; }
.fpe__quand { margin: auto 0 0; display: flex; flex-direction: column; gap: calc(var(--u) * 0.6); }
.fpe__quand .fp-pc { font-size: calc(var(--u) * 2.1); }
.fpe__lieu { font-size: calc(var(--u) * 3.3 * var(--fp-kt)); line-height: 1.25; font-style: italic; }
/* Paysage : photo à gauche */
.fp-format--paysage .fpe__visuel { right: auto; width: calc(var(--u) * 64); height: auto; bottom: calc(var(--u) * 6.5); }
.fp-format--paysage .fpe__marge { display: none; }
.fp-format--paysage .fpe__bas { left: calc(var(--u) * 76); top: calc(var(--u) * 8); bottom: calc(var(--u) * 8); right: calc(var(--u) * 8); grid-template-columns: 1fr; grid-template-rows: auto 1fr; gap: calc(var(--u) * 4); }
.fp-format--paysage .fpe__date { flex-direction: row; align-items: baseline; gap: calc(var(--u) * 2); border-right: 0; border-bottom: calc(var(--u) * 0.14) solid color-mix(in srgb, currentColor 45%, transparent); padding: 0 0 calc(var(--u) * 2); }
/* Carré et allongée : la photo s'adapte */
.fp-format--carre .fpe__visuel { height: calc(var(--u) * 66); }
.fp-format--carre .fpe__marge { height: calc(var(--u) * 66); }
.fp-format--carre .fpe__bas { top: calc(var(--u) * 78); }
.fp-format--allonge .fpe__visuel, .fp-format--allonge .fpe__marge { height: calc(var(--u) * 112); }
.fp-format--allonge .fpe__bas { top: calc(var(--u) * 126); grid-template-columns: 1fr; }
.fp-format--allonge .fpe__date { flex-direction: row; align-items: baseline; gap: calc(var(--u) * 2); border-right: 0; padding: 0 0 calc(var(--u) * 3); }
</style>
