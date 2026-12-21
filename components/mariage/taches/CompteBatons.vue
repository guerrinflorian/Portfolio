<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Compteur de progression « au bâton » : une marque par tâche, groupées par cinq (quatre traits, un barré),
// encrées en sauge quand la tâche est faite. Le tracé varie légèrement, comme à la main.
const props = defineProps<{ faites: number; total: number }>()

const mLargeurGroupe = 30
const lMarques = computed(() => {
  const lM: { d: string; faite: boolean }[] = []
  for (let lI = 0; lI < props.total; lI++) {
    const lGroupe = Math.floor(lI / 5)
    const lRang = lI % 5
    const lX0 = lGroupe * mLargeurGroupe
    const lJeu = ((lI * 37) % 7) / 7 - 0.5                  // petite irrégularité déterministe
    let lD: string
    if (lRang < 4) {
      const lX = lX0 + 3 + lRang * 5 + lJeu * 0.8
      lD = `M${lX.toFixed(1)} ${(4 + lJeu).toFixed(1)} L${(lX + lJeu * 0.9).toFixed(1)} ${(22 - lJeu).toFixed(1)}`
    } else {
      lD = `M${lX0 + 0.5} ${(17 + lJeu).toFixed(1)} L${lX0 + 22.5} ${(8 - lJeu).toFixed(1)}`
    }
    lM.push({ d: lD, faite: lI < props.faites })
  }
  return lM
})
const lLargeur = computed(() => Math.max(1, Math.ceil(props.total / 5)) * mLargeurGroupe)
</script>

<template>
  <svg class="batons" :viewBox="`-1 0 ${lLargeur} 26`" :width="lLargeur" height="26" role="img" :aria-label="`${faites} tâches faites sur ${total}`">
    <path v-for="(lM, lI) in lMarques" :key="lI" :d="lM.d" :class="{ faite: lM.faite }" />
  </svg>
</template>

<style scoped>
.batons { display: block; max-width: 100%; height: auto; overflow: visible; }
.batons path { fill: none; stroke: var(--lin-fonce); stroke-width: 1.35; stroke-linecap: round; transition: stroke 400ms; }
.batons path.faite { stroke: var(--sauge-fonce); stroke-width: 1.6; }
</style>
