<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Côté de l'invité : petit monogramme gravé F, L ou F&L (commun).

const props = withDefaults(defineProps<{ cote: 'florian' | 'lisa' | 'commun' | string; avecTexte?: boolean }>(), { avecTexte: false })
const lParam = useParametresMariage()
const lInfos = computed(() => {
  const lM = lParam.maries.value
  if (props.cote === 'florian') return { lettre: lM.prenom1.charAt(0), texte: lM.prenom1 }
  if (props.cote === 'lisa') return { lettre: lM.prenom2.charAt(0), texte: lM.prenom2 }
  return { lettre: '&', texte: 'Commun' }
})
</script>

<template>
  <span class="m-cote" :class="`m-cote--${cote}`" :title="`Côté ${lInfos.texte}`">
    <i class="m-cote__sceau">{{ lInfos.lettre }}</i>
    <span v-if="avecTexte" class="m-cote__texte">{{ lInfos.texte }}</span>
  </span>
</template>

<style scoped>
.m-cote { display: inline-flex; align-items: center; gap: 7px; }
.m-cote__sceau {
  width: 22px; height: 22px; display: grid; place-items: center; border-radius: 50%;
  font-family: var(--f-titre); font-style: italic; font-size: 14px; font-weight: 600; line-height: 1;
  border: 1px solid currentColor; padding-bottom: 1px;
}
.m-cote--florian { color: var(--brun); }
.m-cote--lisa { color: var(--sauge-fonce); }
.m-cote--commun { color: var(--ocre); }
.m-cote--commun .m-cote__sceau { font-style: normal; font-size: 13px; }
.m-cote__texte { color: var(--encre); font-size: 14px; }
</style>
