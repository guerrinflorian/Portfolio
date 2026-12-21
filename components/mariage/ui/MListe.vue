<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Liste déroulante native (fiable sur téléphone) habillée comme un champ du carnet.

type Option = { valeur: string | number | null; libelle: string }
const props = defineProps<{
  modelValue?: string | number | null
  options: (Option | string)[]
  libelle?: string
  vide?: string          // libellé de l'option « aucune »
  compact?: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [pV: any] }>()
const lId = useId()

const lOptions = computed<Option[]>(() => props.options.map((pO) => typeof pO === 'string' ? { valeur: pO, libelle: pO } : pO))

function surChange(pE: Event) {
  const lIndex = (pE.target as HTMLSelectElement).selectedIndex - (props.vide !== undefined ? 1 : 0)
  emit('update:modelValue', lIndex < 0 ? null : lOptions.value[lIndex].valeur)
}
const lIndexChoisi = computed(() => lOptions.value.findIndex((pO) => pO.valeur === props.modelValue))
</script>

<template>
  <label class="m-liste" :class="{ 'm-liste--compact': compact }" :for="lId">
    <span v-if="libelle" class="t-capitales">{{ libelle }}</span>
    <span class="m-liste__ligne">
      <select :id="lId" class="m-liste__select" @change="surChange">
        <option v-if="vide !== undefined" :selected="lIndexChoisi < 0">{{ vide }}</option>
        <option v-for="(lO, lI) in lOptions" :key="String(lO.valeur)" :selected="lI === lIndexChoisi">{{ lO.libelle }}</option>
      </select>
      <MIcone nom="chevronB" :taille="14" class="m-liste__chevron" />
    </span>
  </label>
</template>

<style scoped>
.m-liste { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.m-liste__ligne { position: relative; display: flex; align-items: center; border-bottom: 1px solid var(--lin-fonce); }
.m-liste__ligne:focus-within { border-color: var(--brun); box-shadow: 0 1px 0 0 var(--brun); }
.m-liste__select {
  appearance: none; -webkit-appearance: none; flex: 1; min-width: 0;
  border: 0; outline: 0; background: transparent; font: inherit; font-size: 15px; color: var(--encre);
  padding: 8px 22px 7px 0; cursor: pointer;
}
.m-liste__select:focus-visible { outline: none; }
.m-liste--compact .m-liste__select { padding: 4px 20px 3px 0; font-size: 14px; }
.m-liste__chevron { position: absolute; right: 0; pointer-events: none; color: var(--terre); }
</style>
