<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Qui s'en occupe : petit sceau gravé F, L ou & (tous les deux).
const props = defineProps<{ pour: 'florian' | 'lisa' | 'nous' | string }>()
const { maries } = useParametresMariage()
const lInfos = computed(() => {
  if (props.pour === 'florian') return { lettre: maries.value.prenom1.charAt(0), texte: `Pour ${maries.value.prenom1}` }
  if (props.pour === 'lisa') return { lettre: maries.value.prenom2.charAt(0), texte: `Pour ${maries.value.prenom2}` }
  return { lettre: '&', texte: 'Pour tous les deux' }
})
</script>

<template>
  <i class="sceau" :class="`sceau--${pour}`" :title="lInfos.texte" :aria-label="lInfos.texte">{{ lInfos.lettre }}</i>
</template>

<style scoped>
.sceau {
  width: 24px; height: 24px; display: inline-grid; place-items: center; border-radius: 50%; flex-shrink: 0;
  font-family: var(--f-titre); font-style: italic; font-size: 15px; font-weight: 600; line-height: 1; padding-bottom: 1px;
  border: 1px solid currentColor;
}
.sceau--florian { color: var(--brun); }
.sceau--lisa { color: var(--sauge-fonce); }
.sceau--nous { color: var(--ocre); font-style: normal; font-size: 14px; }
</style>
