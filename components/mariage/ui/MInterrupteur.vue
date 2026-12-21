<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Interrupteur oui / non, rectangulaire et fin (pas de pilule).

defineProps<{ modelValue?: boolean; libelle?: string; disabled?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [pV: boolean] }>()
</script>

<template>
  <label class="m-inter" :class="{ 'm-inter--on': modelValue }">
    <input type="checkbox" class="m-inter__natif" :checked="modelValue" :disabled="disabled" @change="emit('update:modelValue', ($event.target as HTMLInputElement).checked)">
    <span class="m-inter__rail" aria-hidden="true"><i /></span>
    <span v-if="libelle" class="m-inter__texte">{{ libelle }}</span>
  </label>
</template>

<style scoped>
.m-inter { display: inline-flex; align-items: center; gap: 10px; cursor: pointer; user-select: none; }
.m-inter__natif { position: absolute; opacity: 0; width: 1px; height: 1px; }
.m-inter__rail {
  width: 36px; height: 18px; border: 1.25px solid var(--brun); border-radius: 2px;
  position: relative; background: var(--papier-clair); transition: background var(--transition);
}
.m-inter__rail i {
  position: absolute; top: 2px; left: 2px; width: 12px; height: 11.5px; background: var(--brun);
  border-radius: 1px; transition: transform 200ms cubic-bezier(0.3, 0.1, 0.2, 1), background var(--transition);
}
.m-inter--on .m-inter__rail { background: var(--sauge-pale); border-color: var(--sauge-fonce); }
.m-inter--on .m-inter__rail i { transform: translateX(17.5px); background: var(--sauge-fonce); }
.m-inter__natif:focus-visible + .m-inter__rail { outline: 1.5px solid var(--brun); outline-offset: 2px; }
</style>
