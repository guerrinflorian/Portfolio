<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Studio, onglet « Images » : photo du couple, ornement personnel, fond de carte.
import type { FairePart } from '~/composables/mariage/useFairePart'
import { recetteModele } from '~/composables/mariage/useFairePartStyle'

const props = defineProps<{ fp: FairePart }>()
const mFormes: { valeur: FairePart['photo']['forme']; libelle: string }[] = [
  { valeur: 'rectangle', libelle: 'Rectangle' }, { valeur: 'arche', libelle: 'Arche' }, { valeur: 'ovale', libelle: 'Ovale' },
  { valeur: 'cercle', libelle: 'Cercle' }, { valeur: 'pleine', libelle: 'Pleine largeur' }, { valeur: 'polaroid', libelle: 'Polaroid' },
]
const mFiltres: { valeur: FairePart['photo']['filtre']; libelle: string; css: string }[] = [
  { valeur: 'aucun', libelle: 'Naturel', css: 'none' }, { valeur: 'sepia', libelle: 'Sépia doux', css: 'sepia(.42) saturate(.85) contrast(.96)' },
  { valeur: 'nb', libelle: 'Noir et blanc', css: 'grayscale(1) contrast(1.06)' }, { valeur: 'delave', libelle: 'Délavé', css: 'saturate(.55) contrast(.86) brightness(1.08)' },
]
const lSquelette = computed(() => recetteModele(props.fp.modele).squelette)
</script>

<template>
  <div class="fpim">
    <FairePartTeleverseur
      v-model="fp.images.photo" libelle="Photo du couple" cadrage
      :aide="fp.modele === 'editorial' ? 'Occupe le haut du recto (modèle Éditorial) — une photo verticale ou carrée rend le mieux.' : 'Affichée sur la page en ligne, sous le programme. Elle occupe le recto avec le modèle Éditorial.'"
    />
    <div v-if="fp.images.photo" class="fpim__photo">
      <MInterrupteur v-if="lSquelette === 'centre'" v-model="fp.photo.afficher" libelle="Afficher la photo sur la carte (à la place du monogramme)" />
      <p v-else class="fpim__note">Le modèle choisi place la photo lui-même.</p>
      <div v-if="lSquelette === 'centre'" class="fpim__formes">
        <span class="t-capitales">Forme</span>
        <div class="fpim__choix"><button v-for="lF in mFormes" :key="lF.valeur" type="button" class="fpim__puce" :class="{ 'fpim__puce--choisie': fp.photo.forme === lF.valeur }" @click="fp.photo.forme = lF.valeur; fp.photo.afficher = true">{{ lF.libelle }}</button></div>
      </div>
      <div class="fpim__formes">
        <span class="t-capitales">Filtre</span>
        <div class="fpim__filtres">
          <button v-for="lF in mFiltres" :key="lF.valeur" type="button" class="fpim__filtre" :class="{ 'fpim__filtre--choisi': fp.photo.filtre === lF.valeur }" @click="fp.photo.filtre = lF.valeur">
            <img :src="fp.images.photo.url" alt="" :style="{ filter: lF.css, objectPosition: `${fp.images.photo.x ?? 50}% ${fp.images.photo.y ?? 50}%` }"><span>{{ lF.libelle }}</span>
          </button>
        </div>
      </div>
    </div>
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
.fpim__photo { display: flex; flex-direction: column; gap: 14px; margin-top: -12px; padding: 12px; border: 1px dashed var(--lin); border-radius: var(--r); }
.fpim__note { margin: 0; font-size: 12.5px; color: var(--terre); }
.fpim__formes { display: flex; flex-direction: column; gap: 6px; }
.fpim__choix { display: flex; flex-wrap: wrap; gap: 6px; }
.fpim__puce { padding: 6px 10px; background: var(--papier-clair); border: 1px solid var(--lin); border-radius: var(--r); font-size: 12.5px; color: var(--encre); }
.fpim__puce--choisie { border-color: var(--encre); box-shadow: inset 0 0 0 1px var(--encre); }
.fpim__filtres { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.fpim__filtre { display: flex; flex-direction: column; gap: 4px; padding: 0; background: none; border: 0; font-size: 11.5px; color: var(--terre); }
.fpim__filtre img { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: var(--r); }
.fpim__filtre--choisi img { outline: 1.5px solid var(--encre); outline-offset: 2px; }
.fpim__filtre--choisi { color: var(--encre); }
</style>
