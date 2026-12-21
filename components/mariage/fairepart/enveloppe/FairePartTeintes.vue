<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Studio : nuancier compact (pastilles) + « Autre » (sélecteur de couleur natif). v-model : '#rrggbb' ou ''.
// `vide` : libellé de la pastille « automatique » (valeur ''), dessinée en papier rayé.
const props = withDefaults(defineProps<{
  modelValue: string
  options: { valeur: string; libelle: string }[]
  libelle: string
  vide?: string
  libre?: boolean
}>(), { vide: '', libre: true })
const emit = defineEmits<{ 'update:modelValue': [pV: string] }>()
const lLibre = computed(() => !!props.modelValue && !props.options.some((pO) => pO.valeur.toLowerCase() === props.modelValue.toLowerCase()))
const lId = useId()
</script>

<template>
  <fieldset class="fpte">
    <legend class="t-capitales">{{ libelle }}</legend>
    <div class="fpte__liste" role="radiogroup" :aria-label="libelle">
      <button
        v-if="vide" type="button" role="radio" class="fpte__pastille fpte__pastille--auto" :class="{ 'fpte__pastille--choisie': !modelValue }"
        :aria-checked="!modelValue" :title="vide" @click="emit('update:modelValue', '')"
      ><span class="visuellement-cache">{{ vide }}</span></button>
      <button
        v-for="lO in options" :key="lO.valeur || 'auto'" type="button" role="radio" class="fpte__pastille"
        :class="{ 'fpte__pastille--choisie': modelValue.toLowerCase() === lO.valeur.toLowerCase() }" :style="{ background: lO.valeur }"
        :aria-checked="modelValue.toLowerCase() === lO.valeur.toLowerCase()" :title="lO.libelle" @click="emit('update:modelValue', lO.valeur)"
      ><span class="visuellement-cache">{{ lO.libelle }}</span></button>
      <label v-if="libre" class="fpte__pastille fpte__pastille--libre" :class="{ 'fpte__pastille--choisie': lLibre }" :style="lLibre ? { background: modelValue } : undefined" :for="lId" title="Autre couleur">
        <MIcone v-if="!lLibre" nom="plus" :taille="14" />
        <input :id="lId" type="color" class="fpte__natif" :value="modelValue || '#c9b79c'" @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)">
        <span class="visuellement-cache">Autre couleur</span>
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
.fpte { border: 0; padding: 0; margin: 0; min-width: 0; }
.fpte legend { padding: 0; margin-bottom: 10px; }
.fpte__liste { display: flex; flex-wrap: wrap; gap: 9px; }
.fpte__pastille { position: relative; width: 32px; height: 32px; padding: 0; border-radius: 50%; border: 0; box-shadow: inset 0 0 0 1px rgba(51, 37, 27, 0.18); cursor: pointer; display: grid; place-items: center; color: var(--terre); }
.fpte__pastille--choisie { outline: 1.5px solid var(--encre); outline-offset: 3px; }
.fpte__pastille--auto { background: repeating-linear-gradient(135deg, var(--papier-clair) 0 4px, var(--lin) 4px 5px); }
.fpte__pastille--libre { background: var(--papier-clair); }
.fpte__pastille:focus-visible, .fpte__pastille--libre:focus-within { outline: 1.5px dashed var(--brun); outline-offset: 3px; }
.fpte__natif { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.visuellement-cache { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
</style>
