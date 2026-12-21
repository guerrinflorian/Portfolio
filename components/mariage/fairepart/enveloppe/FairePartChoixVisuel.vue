<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Studio : choix exclusif présenté en vignettes dessinées (groupe de boutons radio, flèches du clavier).
// Le dessin de chaque vignette vient du slot `visuel` ; le libellé est écrit dessous.
const props = withDefaults(defineProps<{
  modelValue: any
  options: { valeur: any; libelle: string }[]
  libelle: string
  largeur?: number           // largeur d'une vignette (px)
  hauteur?: number
  rond?: boolean
  masquerLegende?: boolean
}>(), { largeur: 74, hauteur: 0, rond: false, masquerLegende: false })
const emit = defineEmits<{ 'update:modelValue': [pV: any] }>()

function clavier(pE: KeyboardEvent, pI: number) {
  const lDelta = pE.key === 'ArrowRight' || pE.key === 'ArrowDown' ? 1 : pE.key === 'ArrowLeft' || pE.key === 'ArrowUp' ? -1 : 0
  if (!lDelta) return
  pE.preventDefault()
  const lN = (pI + lDelta + props.options.length) % props.options.length
  emit('update:modelValue', props.options[lN].valeur)
  const lBoutons = (pE.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLElement>('[role=radio]')
  lBoutons?.[lN]?.focus()
}
</script>

<template>
  <fieldset class="fpcv">
    <legend class="t-capitales" :class="{ 'fpcv__legende--cachee': masquerLegende }">{{ libelle }}</legend>
    <div class="fpcv__liste" role="radiogroup" :aria-label="libelle" :style="{ '--l': `${largeur}px`, '--h': `${hauteur || largeur}px` }">
      <button
        v-for="(lO, lI) in options" :key="String(lO.valeur)" type="button" role="radio" class="fpcv__option"
        :class="{ 'fpcv__option--choisie': lO.valeur === modelValue }" :aria-checked="lO.valeur === modelValue"
        :tabindex="lO.valeur === modelValue || (lI === 0 && !options.some((pX) => pX.valeur === modelValue)) ? 0 : -1"
        @click="emit('update:modelValue', lO.valeur)" @keydown="clavier($event, lI)"
      >
        <span class="fpcv__visuel" :class="{ 'fpcv__visuel--rond': rond }"><slot name="visuel" :option="lO" /></span>
        <span class="fpcv__nom">{{ lO.libelle }}</span>
      </button>
    </div>
  </fieldset>
</template>

<style scoped>
.fpcv { border: 0; padding: 0; margin: 0; min-width: 0; }
.fpcv legend { padding: 0; margin-bottom: 10px; }
.fpcv__legende--cachee { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
.fpcv__liste { display: grid; grid-template-columns: repeat(auto-fill, minmax(var(--l), 1fr)); gap: 10px 8px; }
.fpcv__option { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 4px 0 2px; background: none; border: 0; color: var(--terre); min-width: 0; }
.fpcv__option:hover { color: var(--encre); }
.fpcv__visuel {
  position: relative; width: 100%; height: var(--h); display: grid; place-items: center; overflow: hidden;
  border: 1px solid rgba(51, 37, 27, 0.16); border-radius: var(--r); background: var(--papier-clair);
  transition: transform var(--transition);
}
.fpcv__visuel--rond { border: 0; background: none; overflow: visible; }
.fpcv__option--choisie .fpcv__visuel { outline: 1.5px solid var(--encre); outline-offset: 3px; }
.fpcv__option--choisie .fpcv__nom { color: var(--encre); }
.fpcv__option:active .fpcv__visuel { transform: scale(0.97); }
.fpcv__option:focus-visible { outline: none; }
.fpcv__option:focus-visible .fpcv__visuel { outline: 1.5px dashed var(--brun); outline-offset: 3px; }
.fpcv__nom { font-size: 11.5px; line-height: 1.2; text-align: center; }
</style>
