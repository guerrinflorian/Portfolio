<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Studio, onglet « Images » : photo du couple, ornement personnel, fond de carte.
import type { FairePart } from '~/composables/mariage/useFairePart'

defineProps<{ fp: FairePart }>()
</script>

<template>
  <div class="fpim">
    <FairePartTeleverseur
      v-model="fp.images.photo" libelle="Photo du couple" cadrage
      :aide="fp.modele === 'editorial' ? 'Occupe le haut du recto (modèle Éditorial) — une photo verticale ou carrée rend le mieux.' : 'Affichée sur la page en ligne, sous le programme. Elle occupe le recto avec le modèle Éditorial.'"
    />
    <FairePartTeleverseur
      v-model="fp.images.ornement" libelle="Ornement personnel"
      aide="Remplace le dessin du modèle (couronne, guirlande, brin). Idéal : un PNG détouré, tracé fin et sombre."
    />
    <FairePartTeleverseur
      v-model="fp.images.fond" libelle="Fond de carte" cadrage opacite
      aide="Couvre toute la carte, sous le texte. Préférez une texture très claire (papier, aquarelle pâle)."
    />
  </div>
</template>

<style scoped>
.fpim { display: flex; flex-direction: column; gap: 28px; }
</style>
