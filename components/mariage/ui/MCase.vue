<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Case à cocher dessinée (carré à l'encre, coche tracée) ; `rond` pour un choix unique.

const props = defineProps<{ modelValue?: boolean; libelle?: string; rond?: boolean; indetermine?: boolean; disabled?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [pV: boolean] }>()
</script>

<template>
  <label class="m-case" :class="{ 'm-case--rond': rond, 'm-case--cochee': modelValue || indetermine, 'm-case--off': disabled }">
    <input
      type="checkbox" class="m-case__natif" :checked="modelValue" :disabled="disabled"
      :indeterminate="indetermine" @change="emit('update:modelValue', ($event.target as HTMLInputElement).checked)"
      @click.stop
    >
    <span class="m-case__boite" aria-hidden="true">
      <svg v-if="indetermine && !modelValue" viewBox="0 0 16 16"><path d="M4 8h8" /></svg>
      <svg v-else-if="modelValue && !rond" viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg>
      <i v-else-if="modelValue && rond" />
    </span>
    <span v-if="libelle || $slots.default" class="m-case__texte"><slot>{{ libelle }}</slot></span>
  </label>
</template>

<style scoped>
.m-case { display: inline-flex; align-items: flex-start; gap: 10px; cursor: pointer; user-select: none; line-height: 1.35; }
.m-case--off { opacity: 0.45; cursor: not-allowed; }
.m-case__natif { position: absolute; opacity: 0; width: 1px; height: 1px; pointer-events: none; }
.m-case__boite {
  width: 17px; height: 17px; flex-shrink: 0; margin-top: 1px;
  display: grid; place-items: center;
  border: 1.25px solid var(--brun); border-radius: 1px; background: var(--papier-clair);
  transition: background var(--transition), border-color var(--transition);
}
.m-case--rond .m-case__boite { border-radius: 50%; }
.m-case--cochee:not(.m-case--rond) .m-case__boite { background: var(--brun); }
.m-case__boite svg { width: 13px; height: 13px; fill: none; stroke: var(--papier-clair); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.m-case__boite svg path { stroke-dasharray: 20; animation: m-trace 220ms ease-out both; }
.m-case__boite i { width: 7px; height: 7px; border-radius: 50%; background: var(--brun); }
.m-case__natif:focus-visible + .m-case__boite { outline: 1.5px solid var(--brun); outline-offset: 2px; }
@keyframes m-trace { from { stroke-dashoffset: 20; } to { stroke-dashoffset: 0; } }
</style>
