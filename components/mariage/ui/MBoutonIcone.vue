<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Bouton carré ne portant qu'une icône (actions de ligne, barres d'outils). `titre` est obligatoire (accessibilité).

withDefaults(defineProps<{ icone: string; titre: string; actif?: boolean; danger?: boolean; taille?: number; disabled?: boolean }>(), { taille: 34 })
</script>

<template>
  <button
    type="button"
    class="m-bi"
    :class="{ 'm-bi--actif': actif, 'm-bi--danger': danger }"
    :title="titre"
    :aria-label="titre"
    :disabled="disabled"
    :style="{ width: `${taille}px`, height: `${taille}px` }"
  >
    <MIcone :nom="icone" :taille="Math.round(taille * 0.52)" />
  </button>
</template>

<style scoped>
.m-bi {
  display: inline-grid; place-items: center; flex-shrink: 0;
  background: transparent; color: var(--terre);
  border: 1px solid transparent; border-radius: var(--r);
  transition: color var(--transition), border-color var(--transition), background var(--transition);
}
.m-bi:hover:not(:disabled) { color: var(--encre); border-color: var(--lin-fonce); background: var(--papier-clair); }
.m-bi--actif { color: var(--encre); border-color: var(--brun); background: var(--papier-clair); }
.m-bi--danger:hover:not(:disabled) { color: var(--brique); border-color: color-mix(in srgb, var(--brique) 40%, transparent); }
.m-bi:disabled { opacity: 0.35; }
</style>
