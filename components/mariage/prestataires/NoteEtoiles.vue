<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Note sur cinq, en étoiles dessinées au trait. Modifiable si `modifiable` : toucher l'étoile déjà choisie efface la note.
const props = withDefaults(defineProps<{ modelValue: number | null; modifiable?: boolean; taille?: number }>(), { taille: 14 })
const emit = defineEmits<{ 'update:modelValue': [pV: number | null] }>()
const lSurvol = ref<number | null>(null)
const lAffiche = computed(() => lSurvol.value ?? props.modelValue ?? 0)
function choisir(pN: number) { emit('update:modelValue', props.modelValue === pN ? null : pN) }
const mEtoile = 'M12 3.6l2.5 5.3 5.8.7-4.3 4 1.1 5.7L12 16.5l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z'
</script>

<template>
  <span class="ne" :class="{ 'ne--modifiable': modifiable }" :aria-label="modelValue ? `Note : ${modelValue} sur 5` : 'Pas de note'" role="img" @mouseleave="lSurvol = null">
    <component
      :is="modifiable ? 'button' : 'span'" v-for="lN in 5" :key="lN"
      :type="modifiable ? 'button' : undefined" class="ne__etoile" :class="{ 'ne__etoile--pleine': lN <= lAffiche }"
      :title="modifiable ? (modelValue === lN ? 'Effacer la note' : `${lN} sur 5`) : undefined"
      @mouseenter="modifiable && (lSurvol = lN)" @click.stop="modifiable && choisir(lN)"
    >
      <svg viewBox="0 0 24 24" :width="taille" :height="taille" aria-hidden="true"><path :d="mEtoile" /></svg>
    </component>
  </span>
</template>

<style scoped>
.ne { display: inline-flex; align-items: center; gap: 1px; line-height: 0; }
.ne__etoile { display: inline-grid; place-items: center; background: none; border: 0; padding: 0; color: var(--lin-fonce); }
.ne--modifiable .ne__etoile { padding: 4px 2px; }
.ne__etoile svg path { fill: transparent; stroke: currentColor; stroke-width: 1.3; stroke-linejoin: round; transition: fill var(--transition), stroke var(--transition); }
.ne__etoile--pleine { color: var(--ocre); }
.ne__etoile--pleine svg path { fill: color-mix(in srgb, var(--ocre) 38%, var(--papier-clair)); }
</style>
