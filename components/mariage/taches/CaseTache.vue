<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Case de tâche : un carré à l'encre, et la coche tracée à la plume (en sauge) qui déborde un peu, comme à la main.
defineProps<{ modelValue: boolean; titre?: string }>()
const emit = defineEmits<{ 'update:modelValue': [pV: boolean] }>()
</script>

<template>
  <button
    type="button" role="checkbox" class="ct" :class="{ 'ct--faite': modelValue }" :aria-checked="modelValue"
    :aria-label="titre" :title="modelValue ? 'Décocher' : 'Cocher'" @click.stop="emit('update:modelValue', !modelValue)"
  >
    <svg viewBox="0 0 26 26" aria-hidden="true">
      <path class="ct__boite" d="M4.6 7.2c3.9-.3 9.6-.4 14.4-.2.3 4.9.4 9.6.1 14.3-4.9.3-9.6.3-14.5.1-.2-4.6-.3-9.5 0-14.2Z" />
      <path v-if="modelValue" class="ct__coche" d="M7.4 14.6c1.5 1.3 2.8 2.7 3.9 4.4C14.3 12.8 18 7.9 23.4 3.6" />
    </svg>
  </button>
</template>

<style scoped>
.ct { width: 40px; height: 40px; margin: -8px -6px -8px -10px; display: grid; place-items: center; background: none; border: 0; padding: 0; flex-shrink: 0; -webkit-tap-highlight-color: transparent; }
.ct svg { width: 26px; height: 26px; overflow: visible; }
.ct__boite { fill: var(--papier-clair); stroke: var(--brun); stroke-width: 1.25; transition: stroke var(--transition), fill var(--transition); }
.ct:hover .ct__boite { fill: #fff; stroke: var(--encre); }
.ct--faite .ct__boite { stroke: var(--sable); fill: transparent; }
.ct__coche { fill: none; stroke: var(--sauge-fonce); stroke-width: 2.1; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 30; animation: ct-trace 300ms cubic-bezier(0.4, 0, 0.2, 1) both; }
@keyframes ct-trace { from { stroke-dashoffset: 30; } to { stroke-dashoffset: 0; } }
</style>
