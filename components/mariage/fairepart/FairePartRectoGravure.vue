<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Recto « Gravure » : composition lapidaire en capitales, filets anglais (gras + maigre),
// date en chiffres romains puis en toutes lettres. Une seule respiration italique : la phrase d'invitation.
import type { FairePart, FairePartCompose } from '~/composables/mariage/useFairePart'

defineProps<{ fp: FairePart; c: FairePartCompose }>()
</script>

<template>
  <div class="fpg">
    <div class="fpg__filets fpg__filets--haut" aria-hidden="true" />
    <div class="fpg__filets fpg__filets--bas" aria-hidden="true" />

    <div class="fpg__corps">
      <div class="fpg__haut">
        <img v-if="fp.images.ornement" :src="fp.images.ornement.url" alt="" class="fpg__ornement">
        <FairePartOrnement v-else nom="brin" class="fpg__brin fp-orne-teinte" :trait="1" />
        <p v-if="c.annonce" class="fpg__annonce fp-pc fp-pc--fin">{{ c.annonce }}</p>
      </div>

      <h1 class="fpg__noms">
        <span class="fp-nom">{{ c.prenom1 }}</span>
        <span v-if="fp.afficher.nomsDeFamille && c.nom1" class="fp-nom-famille">{{ c.nom1 }}</span>
        <span class="fp-et">&amp;</span>
        <span class="fp-nom">{{ c.prenom2 }}</span>
        <span v-if="fp.afficher.nomsDeFamille && c.nom2" class="fp-nom-famille">{{ c.nom2 }}</span>
      </h1>

      <p v-if="c.invitation" class="fpg__invitation fp-it">{{ c.invitation }}</p>

      <div class="fpg__date">
        <template v-if="c.date.connue">
          <span class="fpg__romains">{{ c.date.romains }}</span>
          <span class="fp-pc fp-pc--fin fpg__lettres">{{ c.date.jour }} {{ c.date.ligne }} {{ c.date.annee }}</span>
          <span v-if="c.heure" class="fp-it fpg__heure">{{ c.heure }}</span>
        </template>
        <span v-else class="fpg__romains fp-inconnu">{{ c.date.ligne }}</span>
      </div>

      <div v-if="fp.afficher.lieu" class="fpg__lieu">
        <span class="fp-pc" :class="{ 'fp-inconnu': !c.lieu.connu }">{{ c.lieu.nom }}</span>
        <span v-if="c.lieu.adresse" class="fp-pc fp-pc--fin fpg__adresse">{{ c.lieu.adresse }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fpg { position: absolute; inset: 0; }
/* Filet anglais : un gras, un maigre */
.fpg__filets { position: absolute; left: 7cqw; right: 7cqw; height: 1.2cqw; border-top: 0.55cqw solid currentColor; opacity: 0.75; }
.fpg__filets::after { content: ''; position: absolute; left: 0; right: 0; top: 0.55cqw; border-top: 0.14cqw solid currentColor; }
.fpg__filets--haut { top: 7cqw; }
.fpg__filets--bas { bottom: 7cqw; transform: scaleY(-1); }
.fpg__corps { position: absolute; inset: 12cqw 9cqw 13cqw; display: flex; flex-direction: column; align-items: center; justify-content: space-between; }
.fpg__haut { display: flex; flex-direction: column; align-items: center; gap: 2.4cqw; }
.fpg__brin { width: 5.5cqw; }
.fpg__ornement { max-width: 30cqw; max-height: 16cqw; }
.fpg__annonce { margin: 0; font-size: 2.2cqw; max-width: 70cqw; }
.fpg__noms { margin: 0; font-weight: inherit; font-size: inherit; }
.fpg__invitation { margin: 0; font-size: 4.3cqw; line-height: 1.25; max-width: 64cqw; }
.fpg__date { display: flex; flex-direction: column; align-items: center; gap: 1.2cqw; }
.fpg__romains { font-size: 5.6cqw; letter-spacing: 0.2em; margin-right: -0.2em; font-weight: 500; line-height: 1; }
.fpg__lettres { font-size: 2.05cqw; max-width: 74cqw; text-wrap: balance; }
.fpg__heure { font-size: 3.9cqw; }
.fpg__lieu { display: flex; flex-direction: column; align-items: center; gap: 0.6cqw; max-width: 74cqw; }
.fpg__adresse { font-size: 2.05cqw; text-wrap: balance; }
</style>
