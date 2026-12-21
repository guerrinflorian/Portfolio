<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Modification sur place : on voit la valeur mise en forme (slot), un toucher ouvre la liste native par-dessus.
// Idéal dans les tableaux (type, côté, état) : rapide à la souris et au doigt.

type Option = { valeur: any; libelle: string }
const props = defineProps<{ modelValue: any; options: (Option | string)[]; titre: string }>()
const emit = defineEmits<{ 'update:modelValue': [pV: any] }>()
const lOptions = computed<Option[]>(() => props.options.map((pO) => (typeof pO === 'string' ? { valeur: pO, libelle: pO } : pO)))
function surChange(pE: Event) {
  const lO = lOptions.value[(pE.target as HTMLSelectElement).selectedIndex]
  if (lO && lO.valeur !== props.modelValue) emit('update:modelValue', lO.valeur)
}
</script>

<template>
  <span class="m-cd" :title="titre">
    <slot />
    <MIcone nom="chevronB" :taille="12" class="m-cd__chevron" />
    <select class="m-cd__select" :aria-label="titre" @change="surChange" @click.stop>
      <option v-for="lO in lOptions" :key="String(lO.valeur)" :selected="lO.valeur === modelValue">{{ lO.libelle }}</option>
    </select>
  </span>
</template>

<style scoped>
.m-cd { position: relative; display: inline-flex; align-items: center; gap: 4px; padding: 3px 4px 3px 0; border-radius: var(--r); }
.m-cd__chevron { color: var(--sable); opacity: 0; transition: opacity var(--transition); }
.m-cd:hover .m-cd__chevron, .m-cd:focus-within .m-cd__chevron { opacity: 1; }
.m-cd:hover { background: rgba(227, 213, 189, 0.45); }
.m-cd__select { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; font-size: 16px; }
@media (hover: none) { .m-cd__chevron { opacity: 0.7; } }
</style>
