<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Nuancier : choix d'une teinte parmi des pastilles de papier découpé (groupe de boutons radio).
// Chaque option : { valeur, libelle, fond, trait? (couleur d'un échantillon d'écriture), motif? (slot) }

defineProps<{
  modelValue: string
  options: { valeur: string; libelle: string; fond: string; trait?: string }[]
  libelle: string
  rond?: boolean           // pastille ronde (cire)
}>()
const emit = defineEmits<{ 'update:modelValue': [pV: string] }>()
</script>

<template>
  <fieldset class="fpn">
    <legend class="t-capitales">{{ libelle }}</legend>
    <div class="fpn__liste" role="radiogroup" :aria-label="libelle">
      <button
        v-for="lO in options" :key="lO.valeur" type="button" role="radio" class="fpn__option"
        :class="{ 'fpn__option--choisie': lO.valeur === modelValue }" :aria-checked="lO.valeur === modelValue"
        @click="emit('update:modelValue', lO.valeur)"
      >
        <span class="fpn__pastille" :class="{ 'fpn__pastille--rond': rond }" :style="{ background: lO.fond, color: lO.trait }">
          <slot name="pastille" :option="lO"><span v-if="lO.trait" class="fpn__aa">Aa</span></slot>
        </span>
        <span class="fpn__nom">{{ lO.libelle }}</span>
      </button>
    </div>
  </fieldset>
</template>

<style scoped>
.fpn { border: 0; padding: 0; margin: 0; min-width: 0; }
.fpn legend { padding: 0; margin-bottom: 10px; }
.fpn__liste { display: flex; flex-wrap: wrap; gap: 6px 4px; }
.fpn__option { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 72px; padding: 6px 2px 4px; background: none; border: 0; border-radius: var(--r); color: var(--terre); }
.fpn__option:hover { color: var(--encre); }
.fpn__pastille {
  position: relative; width: 46px; height: 46px; display: grid; place-items: center; overflow: hidden;
  border: 1px solid rgba(51, 37, 27, 0.18); border-radius: var(--r);
  box-shadow: 0 1px 0 rgba(51, 37, 27, 0.06);
  transition: transform var(--transition);
}
.fpn__pastille--rond { border-radius: 50%; }
.fpn__option--choisie .fpn__pastille { outline: 1.5px solid var(--encre); outline-offset: 3px; }
.fpn__option--choisie .fpn__nom { color: var(--encre); }
.fpn__option:active .fpn__pastille { transform: scale(0.96); }
.fpn__aa { font-family: var(--f-titre); font-style: italic; font-size: 21px; line-height: 1; }
.fpn__nom { font-size: 11.5px; line-height: 1.2; text-align: center; }
</style>
