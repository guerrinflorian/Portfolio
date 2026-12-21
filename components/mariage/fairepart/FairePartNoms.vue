<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Prénoms des mariés (écriture, romaine ou capitales selon la typographie), noms de famille facultatifs.
// disposition : « empiles » (prénom / & / prénom) ou « ligne » (Florian & Lisa).
import type { FairePart, FairePartCompose } from '~/composables/mariage/useFairePart'

withDefaults(defineProps<{ fp: FairePart; c: FairePartCompose; disposition?: 'empiles' | 'ligne' }>(), { disposition: 'empiles' })
</script>

<template>
  <h1 class="fpn" :class="`fpn--${disposition}`">
    <template v-if="disposition === 'ligne'">
      <span class="fp-nom">{{ c.prenom1 }}<span class="fp-et fpn__et-ligne">&amp;</span>{{ c.prenom2 }}</span>
      <span v-if="fp.afficher.nomsDeFamille && (c.nom1 || c.nom2)" class="fp-nom-famille">{{ [c.nom1, c.nom2].filter(Boolean).join(' · ') }}</span>
    </template>
    <template v-else>
      <span class="fp-nom">{{ c.prenom1 }}</span>
      <span v-if="fp.afficher.nomsDeFamille && c.nom1" class="fp-nom-famille">{{ c.nom1 }}</span>
      <span class="fp-et">&amp;</span>
      <span class="fp-nom">{{ c.prenom2 }}</span>
      <span v-if="fp.afficher.nomsDeFamille && c.nom2" class="fp-nom-famille">{{ c.nom2 }}</span>
    </template>
  </h1>
</template>

<style scoped>
.fpn { margin: 0; font-size: inherit; font-weight: inherit; }
.fpn__et-ligne { display: inline !important; margin: 0 0.28em 0 0.22em !important; font-size: 0.62em !important; vertical-align: 0.08em; }
.fpn--ligne .fp-nom { font-size: calc(var(--u) * 9.4 * var(--fp-k)); }
.fp-noms--capitales .fpn--ligne .fp-nom { font-size: calc(var(--u) * 5.6 * var(--fp-k)); }
</style>
