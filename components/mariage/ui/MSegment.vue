<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Choix exclusif en ligne (onglets de registre) : texte en petites capitales, trait sous l'option active.

type Option = { valeur: any; libelle: string; compte?: number }
defineProps<{ modelValue: any; options: Option[] }>()
const emit = defineEmits<{ 'update:modelValue': [pV: any] }>()
</script>

<template>
  <div class="m-segment" role="tablist">
    <button
      v-for="lO in options" :key="String(lO.valeur)" type="button" role="tab"
      class="m-segment__option" :class="{ 'm-segment__option--actif': lO.valeur === modelValue }"
      :aria-selected="lO.valeur === modelValue" @click="emit('update:modelValue', lO.valeur)"
    >
      {{ lO.libelle }}<sup v-if="lO.compte !== undefined">{{ lO.compte }}</sup>
    </button>
  </div>
</template>

<style scoped>
.m-segment { display: flex; gap: 22px; border-bottom: 1px solid var(--lin); overflow-x: auto; scrollbar-width: none; }
.m-segment::-webkit-scrollbar { display: none; }
.m-segment__option {
  background: none; border: 0; padding: 10px 0 9px; margin-bottom: -1px;
  font-family: var(--f-texte); font-size: 11.5px; font-weight: 500; letter-spacing: 0.14em; text-transform: uppercase;
  color: var(--terre); border-bottom: 1.5px solid transparent; white-space: nowrap;
  transition: color var(--transition), border-color var(--transition);
}
.m-segment__option:hover { color: var(--encre); }
.m-segment__option--actif { color: var(--encre); border-bottom-color: var(--brun); }
.m-segment__option sup { font-size: 10px; letter-spacing: 0; margin-left: 3px; color: var(--sauge-fonce); font-weight: 500; }
</style>
