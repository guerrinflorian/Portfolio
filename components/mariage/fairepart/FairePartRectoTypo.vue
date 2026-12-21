<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Recto « Typographique » : une esperluette immense dans la couleur d'accent sert de décor ;
// les deux prénoms en capitales se répondent en diagonale, la date en ligne en pied.
import type { FairePart, FairePartCompose } from '~/composables/mariage/useFairePart'

defineProps<{ fp: FairePart; c: FairePartCompose; peinture: string }>()
</script>

<template>
  <div class="fpt">
    <span class="fpt__esperluette" aria-hidden="true">&amp;</span>
    <p v-if="c.annonce" class="fpt__annonce fp-pc fp-pc--fin">{{ c.annonce }}</p>
    <h1 class="fpt__noms">
      <span class="fpt__n1 fp-dorable">{{ c.prenom1 }}</span>
      <span class="fpt__et">et</span>
      <span class="fpt__n2 fp-dorable">{{ c.prenom2 }}</span>
    </h1>
    <div class="fpt__pied">
      <p v-if="c.invitation" class="fpt__invitation fp-it">{{ c.invitation }}</p>
      <FairePartDateBloc :fp="fp" :c="c" variante="ligne" />
      <span v-if="fp.afficher.lieu" class="fp-pc fp-pc--fin fpt__lieu" :class="{ 'fp-inconnu': !c.lieu.connu }">{{ c.lieu.nom }}<template v-if="c.lieu.ville"> — {{ c.lieu.ville }}</template></span>
    </div>
  </div>
</template>

<style scoped>
.fpt { position: absolute; inset: 0; }
.fpt__esperluette {
  position: absolute; left: 50%; top: 45%; transform: translate(-50%, -50%);
  font-family: var(--fp-f-texte); font-style: italic; font-weight: 400; font-size: calc(var(--u) * 112); line-height: 1; color: var(--fp-orne); opacity: 0.72; pointer-events: none;
}
.fpt__annonce { position: absolute; left: 0; right: 0; top: calc(var(--u) * 9); margin: 0; font-size: calc(var(--u) * 2.1); }
.fpt__noms { position: absolute; inset: calc(var(--u) * 20) calc(var(--u) * 9) auto; margin: 0; height: calc(var(--u) * 66); font-weight: inherit; }
.fpt__n1, .fpt__n2 { position: absolute; font-family: var(--fp-f-caps); text-transform: uppercase; font-weight: 500; font-size: calc(var(--u) * 7.6 * var(--fp-k)); letter-spacing: calc(0.22em * var(--fp-track)); line-height: 1; white-space: nowrap; }
.fpt__n1 { left: 0; top: 0; }
.fpt__n2 { right: calc(var(--u) * -1.6); bottom: 0; }
.fpt__et { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); font-family: var(--fp-f-texte); font-style: italic; font-size: calc(var(--u) * 4); opacity: 0; }
.fpt__pied { position: absolute; left: calc(var(--u) * 8); right: calc(var(--u) * 8); bottom: calc(var(--u) * 9); display: flex; flex-direction: column; align-items: center; gap: calc(var(--u) * 1.6); }
.fpt__invitation { margin: 0; font-size: calc(var(--u) * 4.2 * var(--fp-kt)); }
.fpt__lieu { font-size: calc(var(--u) * 2); }
.fp-format--paysage .fpt__noms { height: calc(var(--u) * 42); inset: calc(var(--u) * 16) calc(var(--u) * 14) auto; }
.fp-format--paysage .fpt__esperluette { font-size: calc(var(--u) * 92); top: 44%; }
.fp-format--carre .fpt__noms { height: calc(var(--u) * 50); }
.fp-format--carre .fpt__esperluette { font-size: calc(var(--u) * 100); }
</style>
