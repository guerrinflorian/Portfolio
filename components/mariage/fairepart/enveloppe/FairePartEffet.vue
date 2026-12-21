<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Pluie discrète à l'ouverture : pétales qui tournoient, ou confettis de papier découpé.
// Une trentaine d'éléments, animés uniquement en transform (fluide sur téléphone), joués une seule fois.
// Rien n'est rendu si l'invité préfère réduire les animations.
const props = withDefaults(defineProps<{ sorte: 'petales' | 'confettis'; couleurs?: string[]; fixe?: boolean }>(), {
  couleurs: () => ['#e9c9c3', '#f3e1d8', '#d9a7a2', '#f6efe4'], fixe: true,
})
const lVisible = ref(false)
onMounted(() => { lVisible.value = !window.matchMedia('(prefers-reduced-motion: reduce)').matches })

const lElements = computed(() => {
  let lA = props.sorte === 'petales' ? 11 : 23
  const lAlea = () => { lA = (lA * 9301 + 49297) % 233280; return lA / 233280 }
  const lN = props.sorte === 'petales' ? 26 : 38
  return Array.from({ length: lN }, (_, pI) => ({
    x: `${(lAlea() * 104 - 2).toFixed(1)}%`,
    dx: `${((lAlea() - 0.5) * 22).toFixed(1)}vw`,
    duree: `${(3.4 + lAlea() * 2.2).toFixed(2)}s`,
    delai: `${(lAlea() * 1.3).toFixed(2)}s`,
    rot: `${Math.round(180 + lAlea() * 540) * (lAlea() > 0.5 ? 1 : -1)}deg`,
    balance: `${(1.1 + lAlea() * 1.1).toFixed(2)}s`,
    taille: props.sorte === 'petales' ? 10 + lAlea() * 9 : 5 + lAlea() * 5,
    couleur: props.couleurs[pI % props.couleurs.length],
    forme: Math.floor(lAlea() * 3),
  }))
})
</script>

<template>
  <div v-if="lVisible" class="fpeff" :class="{ 'fpeff--fixe': fixe }" aria-hidden="true">
    <span
      v-for="(lE, lI) in lElements" :key="lI" class="fpeff__chute"
      :style="{ left: lE.x, '--dx': lE.dx, animationDuration: lE.duree, animationDelay: lE.delai }"
    >
      <span class="fpeff__balance" :style="{ animationDuration: lE.balance, '--rot': lE.rot }">
        <svg v-if="sorte === 'petales'" :width="lE.taille" :height="lE.taille * 1.2" viewBox="0 0 10 12" class="fpeff__piece" :style="{ animationDuration: lE.duree, '--rot': lE.rot }">
          <path d="M5 .4C8.3 2.6 9.6 6.6 5 11.6.4 6.6 1.7 2.6 5 .4Z" :fill="lE.couleur" />
          <path d="M5 2.4C5.6 5 5.5 7.6 5 10" fill="none" stroke="#000" stroke-opacity="0.08" stroke-width="0.5" />
        </svg>
        <span
          v-else class="fpeff__piece fpeff__confetti" :class="`fpeff__confetti--${lE.forme}`"
          :style="{ width: `${lE.taille}px`, height: `${lE.forme === 2 ? lE.taille : lE.taille * 0.55}px`, background: lE.couleur, animationDuration: lE.duree, '--rot': lE.rot }"
        />
      </span>
    </span>
  </div>
</template>

<style scoped>
.fpeff { position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: 40; }
.fpeff--fixe { position: fixed; }
.fpeff__chute { position: absolute; top: -24px; animation: fpeff-chute linear both; will-change: transform; }
.fpeff__balance { display: block; animation: fpeff-balance ease-in-out infinite alternate; }
.fpeff__piece { display: block; animation: fpeff-tourne linear both; }
.fpeff__confetti { border-radius: 0.5px; box-shadow: inset 0 0 0 0.5px rgba(0, 0, 0, 0.05); }
.fpeff__confetti--2 { border-radius: 50%; }
@keyframes fpeff-chute {
  0% { transform: translate3d(0, 0, 0); opacity: 0; }
  8% { opacity: 1; }
  85% { opacity: 1; }
  100% { transform: translate3d(var(--dx), 108vh, 0); opacity: 0; }
}
@keyframes fpeff-balance { from { transform: translateX(-14px); } to { transform: translateX(14px); } }
@keyframes fpeff-tourne { from { transform: rotate(0deg) rotateX(0deg); } to { transform: rotate(var(--rot)) rotateX(540deg); } }
@media (prefers-reduced-motion: reduce) { .fpeff { display: none; } }
</style>
