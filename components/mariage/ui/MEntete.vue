<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// En-tête de page : numéro de chapitre en chiffres romains, titre, phrase d'accompagnement, actions à droite.
defineProps<{ chapitre?: string; titre: string; sousTitre?: string }>()
</script>

<template>
  <header class="m-entete apparait">
    <div class="pousse">
      <p v-if="chapitre" class="m-entete__chapitre"><span>{{ chapitre }}</span></p>
      <h1 class="t-titre">{{ titre }}</h1>
      <p v-if="sousTitre" class="m-entete__sous">{{ sousTitre }}</p>
    </div>
    <div v-if="$slots.default" class="m-entete__actions"><slot /></div>
  </header>
</template>

<style scoped>
.m-entete { display: flex; align-items: flex-end; gap: 20px; flex-wrap: wrap; margin-bottom: 26px; }
.m-entete__chapitre { font-family: var(--f-titre); font-style: italic; font-size: 17px; color: var(--sauge-fonce); margin-bottom: 2px; display: flex; align-items: center; gap: 10px; }
.m-entete__chapitre::after { content: ''; width: 34px; height: 1px; background: var(--sauge); }
.m-entete__sous { color: var(--terre); margin-top: 6px; font-size: 14.5px; max-width: 620px; }
.m-entete__actions { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
@media (max-width: 720px) {
  .m-entete { flex-direction: column; align-items: stretch; gap: 14px; margin-bottom: 20px; }
  .m-entete__actions { width: 100%; flex-wrap: nowrap; gap: 8px; }
  .m-entete__actions > :deep(*) { flex: 1 1 0; min-width: 0; }
  .m-entete__actions :deep(.m-bouton) { padding: 0 10px; font-size: 11px; letter-spacing: 0.1em; min-height: 42px; }
  .m-entete__actions :deep(.m-menu .m-bouton) { width: 100%; }
}
</style>
