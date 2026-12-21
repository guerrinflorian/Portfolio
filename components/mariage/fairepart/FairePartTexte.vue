<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Texte avec les abréviations ordinales en exposant (1er, 2e, 1re) — sans v-html.
const props = defineProps<{ texte: string }>()
const lMorceaux = computed(() => {
  const lR: { t: string; sup: boolean }[] = []
  const lExp = /(\d)(er|re|e)(?=[\s  ,.;:)]|$)/g
  let lDernier = 0; let lM: RegExpExecArray | null
  while ((lM = lExp.exec(props.texte))) {
    lR.push({ t: props.texte.slice(lDernier, lM.index + 1), sup: false }, { t: lM[2], sup: true })
    lDernier = lM.index + lM[0].length
  }
  lR.push({ t: props.texte.slice(lDernier), sup: false })
  return lR
})
</script>

<template>
  <span><template v-for="(lM, lI) in lMorceaux" :key="lI"><sup v-if="lM.sup" class="fp-exposant">{{ lM.t }}</sup><template v-else>{{ lM.t }}</template></template></span>
</template>

<style>
.fp-exposant { font-size: 0.62em; vertical-align: 0; position: relative; top: -0.5em; line-height: 0; letter-spacing: 0.02em; }
</style>
