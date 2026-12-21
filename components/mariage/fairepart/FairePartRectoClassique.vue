<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Recto « Classique » : composition centrée, double filet, monogramme couronné d'olivier.
import type { FairePart, FairePartCompose } from '~/composables/mariage/useFairePart'

defineProps<{ fp: FairePart; c: FairePartCompose }>()
</script>

<template>
  <div class="fpc">
    <div class="fpc__cadre" aria-hidden="true" />
    <div class="fpc__corps">
      <div v-if="fp.afficher.monogramme" class="fpc__mono">
        <img v-if="fp.images.ornement" :src="fp.images.ornement.url" alt="" class="fpc__mono-img">
        <template v-else>
          <FairePartOrnement nom="couronne" class="fp-orne-teinte" :trait="1.1" />
          <span class="fpc__lettres">
            <span class="fpc__l1">{{ c.monogramme[0] }}</span><span class="fpc__esp">&amp;</span><span class="fpc__l2">{{ c.monogramme[1] }}</span>
          </span>
        </template>
      </div>

      <p v-if="c.annonce" class="fpc__annonce fp-it">{{ c.annonce }}</p>

      <h1 class="fpc__noms">
        <span class="fp-nom">{{ c.prenom1 }}</span>
        <span v-if="fp.afficher.nomsDeFamille && c.nom1" class="fp-nom-famille">{{ c.nom1 }}</span>
        <span class="fp-et">&amp;</span>
        <span class="fp-nom">{{ c.prenom2 }}</span>
        <span v-if="fp.afficher.nomsDeFamille && c.nom2" class="fp-nom-famille">{{ c.nom2 }}</span>
      </h1>

      <p v-if="c.invitation" class="fpc__invitation fp-it">{{ c.invitation }}</p>

      <FairePartOrnement nom="fleuron" class="fpc__fleuron" :trait="0.9" />

      <div class="fpc__date">
        <template v-if="c.date.connue">
          <span class="fp-pc fp-pc--fin">{{ c.date.jour }}</span>
          <span class="fpc__jour">{{ c.date.ligne }}</span>
          <span class="fp-pc fp-pc--fin">{{ c.date.annee }}</span>
          <span v-if="c.heure" class="fpc__heure fp-it">{{ c.heure }}</span>
        </template>
        <span v-else class="fpc__jour fp-inconnu">{{ c.date.ligne }}</span>
      </div>

      <div v-if="fp.afficher.lieu" class="fpc__lieu">
        <span class="fp-pc" :class="{ 'fp-inconnu': !c.lieu.connu }">{{ c.lieu.nom }}</span>
        <span v-if="c.lieu.adresse" class="fpc__adresse fp-it">{{ c.lieu.adresse }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fpc { position: absolute; inset: 0; }
/* Double filet : un trait franc, un trait fin, 1 mm d'écart. */
.fpc__cadre { position: absolute; inset: 4.4cqw; border: 0.22cqw solid currentColor; opacity: 0.5; }
.fpc__cadre::after { content: ''; position: absolute; inset: 0.9cqw; border: 0.1cqw solid currentColor; }
.fpc__corps {
  position: absolute; inset: 9cqw 10cqw 9.5cqw;
  display: flex; flex-direction: column; align-items: center; justify-content: space-between;
}
.fpc__mono { position: relative; width: 28cqw; flex-shrink: 0; }
.fpc__mono-img { display: block; width: 100%; height: auto; }
.fpc__lettres {
  position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  font-weight: 500; font-size: 9.8cqw; line-height: 1; padding-bottom: 1.6cqw;
}
.fpc__l1 { transform: translate(0.9cqw, -0.9cqw); }
.fpc__l2 { transform: translate(-0.6cqw, 1.2cqw); }
.fpc__esp { font-style: italic; font-weight: 400; font-size: 4.6cqw; color: var(--fp-orne); margin: 0 0.4cqw; transform: translateY(-0.2cqw); }

.fpc__annonce { font-size: 4.3cqw; line-height: 1.2; max-width: 70cqw; margin-top: 1cqw; }
.fpc__noms { margin: 0; font-size: inherit; font-weight: inherit; }
.fpc__invitation { font-size: 4.3cqw; line-height: 1.25; max-width: 66cqw; }
.fpc__fleuron { width: 34cqw; color: var(--fp-orne); }
.fpc__date { display: flex; flex-direction: column; align-items: center; gap: 0.3cqw; }
.fpc__jour { font-size: 5.6cqw; line-height: 1.1; font-weight: 500; }
.fpc__heure { font-size: 4cqw; margin-top: 0.8cqw; }
.fpc__lieu { display: flex; flex-direction: column; align-items: center; gap: 0.3cqw; max-width: 70cqw; }
.fpc__adresse { font-size: 3.6cqw; line-height: 1.25; }
</style>
