<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Icônes au trait fin (1.25), dessinées pour le carnet : pas de bibliothèque générique.

const props = withDefaults(defineProps<{ nom: string; taille?: number | string; trait?: number }>(), {
  taille: 18,
  trait: 1.25,
})

// Chaque icône : liste de chemins SVG dans une boîte 24x24.
const mIcones: Record<string, string[]> = {
  accueil: ['M4 11.5 12 5l8 6.5', 'M6.5 10v9h11v-9', 'M10 19v-5h4v5'],
  invites: ['M9 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 11Z', 'M3.5 19c.6-3.3 2.8-5.2 5.5-5.2s4.9 1.9 5.5 5.2', 'M16 5.2a3 3 0 0 1 0 5.6', 'M17.5 13.9c1.7.6 2.7 2.3 3 5.1'],
  // Table ronde vue de dessus : le plateau et six chaises
  table: ['M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M12 5.3a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z', 'M12 21.7a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z', 'M5.7 9.2a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z', 'M18.3 9.2a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z', 'M5.7 17.8a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z', 'M18.3 17.8a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z'],
  budget: ['M5 6.5h14v11H5z', 'M5 9.5h14', 'M8 14h3', 'M15.5 14h.5'],
  prestataires: ['M4 8.5h16v10H4z', 'M9 8.5V6.2c0-.6.5-1.2 1.2-1.2h3.6c.7 0 1.2.6 1.2 1.2v2.3', 'M4 13h16'],
  taches: ['M5 5h14v14H5z', 'M8.5 12.2l2.3 2.3 4.7-5'],
  fairepart: ['M3.5 6.5h17v11h-17z', 'M3.5 7l8.5 6.5L20.5 7'],
  reponses: ['M5 5.5h14v10H10l-4 3.5v-3.5H5z', 'M8.5 9.5h7', 'M8.5 12h4.5'],
  reglages: ['M5 7h9', 'M18 7h1', 'M16 5v4', 'M5 12h3', 'M12 12h7', 'M10 10v4', 'M5 17h7', 'M16 17h3', 'M14 15v4'],
  cloche: ['M7 16.5V11a5 5 0 0 1 10 0v5.5l1.3 1.5H5.7z', 'M10.3 19.5a1.9 1.9 0 0 0 3.4 0'],
  plus: ['M12 5v14', 'M5 12h14'],
  moins: ['M5 12h14'],
  croix: ['M6.5 6.5l11 11', 'M17.5 6.5l-11 11'],
  coche: ['M5 12.5l4.5 4.5L19 7.5'],
  recherche: ['M10.5 16.5a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z', 'M15 15l4.5 4.5'],
  filtre: ['M4.5 6h15', 'M7.5 12h9', 'M10.5 18h3'],
  imprimer: ['M7 9V4.5h10V9', 'M7 16H4.5V9h15v7H17', 'M7 13.5h10V20H7z'],
  lien: ['M10 14a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1', 'M14 10a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1'],
  qr: ['M4.5 4.5h6v6h-6z', 'M13.5 4.5h6v6h-6z', 'M4.5 13.5h6v6h-6z', 'M7 7h1v1H7z', 'M16 7h1v1h-1z', 'M7 16h1v1H7z', 'M13.5 13.5h2.5V16', 'M19.5 13.5V16', 'M13.5 19.5h6', 'M16.8 16.8v.4'],
  poubelle: ['M5 7h14', 'M9.5 7V5h5v2', 'M7 7l.8 12h8.4L17 7', 'M10.5 10.5v5.5', 'M13.5 10.5v5.5'],
  crayon: ['M5 19l1-4L16 5l3 3L9 18z', 'M14 7l3 3'],
  chevronD: ['M9.5 6l6 6-6 6'],
  chevronG: ['M14.5 6l-6 6 6 6'],
  chevronB: ['M6 9.5l6 6 6-6'],
  chevronH: ['M6 14.5l6-6 6 6'],
  fleche: ['M5 12h14', 'M13.5 6.5 19 12l-5.5 5.5'],
  points: ['M6 12h.01', 'M12 12h.01', 'M18 12h.01'],
  calendrier: ['M5 6.5h14v13H5z', 'M5 10.5h14', 'M9 4v4', 'M15 4v4'],
  lieu: ['M12 20.5s6-5.6 6-10.5a6 6 0 1 0-12 0c0 4.9 6 10.5 6 10.5Z', 'M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z'],
  // Cloche de service sur son plateau
  traiteur: ['M4 16.5h16', 'M5.5 16.5a6.5 6.5 0 0 1 13 0', 'M12 10V8.6', 'M12 8.6a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2Z', 'M3 19h18'],
  horloge: ['M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'M12 7.5V12l3 2'],
  oeil: ['M2.8 12s3.3-6 9.2-6 9.2 6 9.2 6-3.3 6-9.2 6-9.2-6-9.2-6Z', 'M12 14.6a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z'],
  enveloppeOuverte: ['M3.5 10l8.5-6 8.5 6v9.5h-17z', 'M3.5 10l8.5 6 8.5-6'],
  image: ['M4.5 5.5h15v13h-15z', 'M4.5 15.5l4.2-4 3.3 3 2.5-2.2 5 4.2', 'M15 9.5h.01'],
  glisser: ['M9 6h.01', 'M15 6h.01', 'M9 12h.01', 'M15 12h.01', 'M9 18h.01', 'M15 18h.01'],
  telecharger: ['M12 4.5v10', 'M7.5 10.5 12 15l4.5-4.5', 'M5 19.5h14'],
  televerser: ['M12 15.5v-10', 'M7.5 9.5 12 5l4.5 4.5', 'M5 19.5h14'],
  copier: ['M8.5 8.5h10v11h-10z', 'M15.5 8.5v-3h-10v11h3'],
  deconnexion: ['M10 5H5.5v14H10', 'M14 8l4 4-4 4', 'M18 12H9'],
  coeur: ['M12 19s-7-4.4-7-9.3A3.9 3.9 0 0 1 12 7.6a3.9 3.9 0 0 1 7 2.1C19 14.6 12 19 12 19Z'],
  anneaux: ['M9.5 18.5a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z', 'M14.5 15.5a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z'],
  feuille: ['M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z', 'M5 19l7-7'],
  telephone: ['M7 4.5h3l1.5 4-2 1.3a9 9 0 0 0 4.7 4.7l1.3-2 4 1.5v3a2 2 0 0 1-2 2A14.5 14.5 0 0 1 5 6.5a2 2 0 0 1 2-2Z'],
  mail: ['M4 6.5h16v11H4z', 'M4 7l8 6 8-6'],
  alerte: ['M12 4.5 20.5 19h-17z', 'M12 10v4', 'M12 16.6v.2'],
  info: ['M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'M12 11v5', 'M12 8v.2'],
  annuler: ['M8 7 4.5 10.5 8 14', 'M4.5 10.5h9.5a5 5 0 0 1 0 10H11'],
  rotation: ['M19 8.5A7.5 7.5 0 1 0 19.5 14', 'M19.5 4.5v4h-4'],
  // Témoin : une rosette à deux rubans
  temoin: ['M12 12.6a3.8 3.8 0 1 0 0-7.6 3.8 3.8 0 0 0 0 7.6Z', 'M12 10.2a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8Z', 'M9.6 11.8 8.2 19l2.6-1.4L12 20l1.2-2.4 2.6 1.4-1.4-7.2'],
  menu: ['M4.5 7h15', 'M4.5 12h15', 'M4.5 17h15'],
  retablir: ['M16 7l3.5 3.5L16 14', 'M19.5 10.5H10a5 5 0 0 0 0 10h3'],
  grille: ['M5 5h5v5H5z', 'M14 5h5v5h-5z', 'M5 14h5v5H5z', 'M14 14h5v5h-5z'],
  baguette: ['M5 19 15.5 8.5', 'M14 7l3 3', 'M18.5 3.5v3', 'M17 5h3', 'M20 10v2.4', 'M18.8 11.2h2.4', 'M9.5 3.8v2.4', 'M8.3 5h2.4'],
  etiquette: ['M4 12l5.5-6h10.5v12H9.5z', 'M9 12h.01'],
  cadre: ['M4.5 9V4.5H9', 'M15 4.5h4.5V9', 'M19.5 15v4.5H15', 'M9 19.5H4.5V15'],
  salle: ['M4 5h16v14H4z', 'M4 10h6v9', 'M14 19v-5h6'],
}

const mChemins = computed(() => mIcones[props.nom] ?? mIcones.points)
</script>

<template>
  <svg
    class="m-icone"
    :width="taille"
    :height="taille"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="trait"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path v-for="(lD, lI) in mChemins" :key="lI" :d="lD" />
  </svg>
</template>

<style scoped>
.m-icone { flex-shrink: 0; display: inline-block; vertical-align: middle; }
</style>
