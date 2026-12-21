<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Recto « Botanique » : guirlande de sauge au trait (lavis très pâle), date en registre à trois cases,
// deux brins dans les coins bas. Les chiffres restent en chiffres : c'est la composition qui parle.
import type { FairePart, FairePartCompose } from '~/composables/mariage/useFairePart'

defineProps<{ fp: FairePart; c: FairePartCompose }>()
</script>

<template>
  <div class="fpb">
    <div class="fpb__tete">
      <img v-if="fp.images.ornement" :src="fp.images.ornement.url" alt="" class="fpb__ornement">
      <FairePartOrnement v-else nom="guirlande" class="fp-orne-teinte" :trait="0.85" lavis />
    </div>
    <FairePartOrnement nom="angle" class="fpb__coin fpb__coin--g fp-orne-teinte" :trait="0.9" lavis />
    <FairePartOrnement nom="angle" class="fpb__coin fpb__coin--d fp-orne-teinte" :trait="0.9" lavis />

    <div class="fpb__corps">
      <p v-if="c.annonce" class="fpb__annonce fp-it">{{ c.annonce }}</p>
      <h1 class="fpb__noms">
        <span class="fp-nom">{{ c.prenom1 }}</span>
        <span v-if="fp.afficher.nomsDeFamille && c.nom1" class="fp-nom-famille">{{ c.nom1 }}</span>
        <span class="fp-et">&amp;</span>
        <span class="fp-nom">{{ c.prenom2 }}</span>
        <span v-if="fp.afficher.nomsDeFamille && c.nom2" class="fp-nom-famille">{{ c.nom2 }}</span>
      </h1>
      <p v-if="c.invitation" class="fpb__invitation fp-it">{{ c.invitation }}</p>

      <div v-if="c.date.connue" class="fpb__date">
        <span class="fpb__case fp-pc fp-pc--fin">{{ c.date.jour }}</span>
        <span class="fpb__centre">
          <span class="fp-pc fp-pc--fin">{{ c.date.ligne.replace(/^\S+\s/, '') }}</span>
          <span class="fpb__jj">{{ Number(c.date.j) }}</span>
          <span class="fp-pc fp-pc--fin">{{ c.date.a }}</span>
        </span>
        <span class="fpb__case fp-pc fp-pc--fin">{{ fp.afficher.heure && c.heureCourte ? c.heureCourte : '·' }}</span>
      </div>
      <p v-else class="fpb__inconnue fp-it">{{ c.date.ligne }}</p>

      <div v-if="fp.afficher.lieu" class="fpb__lieu">
        <span class="fp-pc" :class="{ 'fp-inconnu': !c.lieu.connu }">{{ c.lieu.nom }}</span>
        <span v-if="c.lieu.adresse" class="fp-it fpb__adresse">{{ c.lieu.adresse }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fpb { position: absolute; inset: 0; }
.fpb__tete { position: absolute; left: 7cqw; right: 7cqw; top: 6.5cqw; display: flex; justify-content: center; }
.fpb__ornement { max-width: 100%; max-height: 24cqw; }
.fpb__coin { position: absolute; width: 20cqw; bottom: 3.6cqw; }
.fpb__coin--g { left: 3.6cqw; transform: scaleY(-1); }
.fpb__coin--d { right: 3.6cqw; transform: scale(-1, -1); }
.fpb__corps { position: absolute; inset: 31cqw 11cqw 15cqw; display: flex; flex-direction: column; align-items: center; justify-content: space-between; }
.fpb__annonce { margin: 0; font-size: 4.2cqw; line-height: 1.2; }
.fpb__noms { margin: 0; font-weight: inherit; font-size: inherit; }
.fpb__invitation { margin: 0; font-size: 4.2cqw; line-height: 1.25; max-width: 66cqw; }
.fpb__date { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 4cqw; width: 70cqw; }
.fpb__case { border-top: 0.14cqw solid; border-bottom: 0.14cqw solid; border-color: color-mix(in srgb, currentColor 55%, transparent); padding: 1.1cqw 0 0.9cqw; font-size: 2.2cqw; }
.fpb__centre { display: flex; flex-direction: column; align-items: center; }
.fpb__centre .fp-pc { font-size: 2.2cqw; }
.fpb__jj { font-size: 12cqw; line-height: 0.95; font-weight: 500; font-variant-numeric: lining-nums; }
.fpb__inconnue { margin: 0; font-size: 5.4cqw; }
.fpb__lieu { display: flex; flex-direction: column; align-items: center; gap: 0.3cqw; max-width: 70cqw; }
.fpb__adresse { font-size: 3.5cqw; line-height: 1.25; }
</style>
