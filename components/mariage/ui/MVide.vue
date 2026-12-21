<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// État vide : petit dessin au trait + phrase en italique + action éventuelle.
defineProps<{ titre: string; texte?: string; dessin?: 'enveloppe' | 'table' | 'liste' | 'carnet' }>()
</script>

<template>
  <div class="m-vide">
    <svg class="m-vide__dessin" viewBox="0 0 120 80" aria-hidden="true">
      <g v-if="dessin === 'table'"><circle cx="60" cy="42" r="20" /><circle v-for="lA in 8" :key="lA" :cx="60 + 30 * Math.cos((lA * Math.PI) / 4)" :cy="42 + 30 * Math.sin((lA * Math.PI) / 4)" r="4.5" /></g>
      <g v-else-if="dessin === 'liste'"><path d="M30 14h60v56H30z" /><path d="M40 28h40M40 40h40M40 52h26" /><path d="M86 8c4 6 4 12 0 18" class="sauge" /></g>
      <g v-else-if="dessin === 'carnet'"><path d="M34 12h52v58H34z" /><path d="M42 12v58" /><path d="M52 28h26M52 38h20" /></g>
      <g v-else><path d="M22 22h76v46H22z" /><path d="M22 23l38 28 38-28" /><circle cx="60" cy="51" r="6" class="sauge" /></g>
    </svg>
    <p class="m-vide__titre">{{ titre }}</p>
    <p v-if="texte" class="m-vide__texte">{{ texte }}</p>
    <div v-if="$slots.default" class="m-vide__action"><slot /></div>
  </div>
</template>

<style scoped>
.m-vide { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 48px 20px; }
.m-vide__dessin { width: 120px; height: 80px; fill: none; stroke: var(--lin-fonce); stroke-width: 1.2; stroke-linecap: round; stroke-linejoin: round; margin-bottom: 14px; }
.m-vide__dessin .sauge { stroke: var(--sauge); }
.m-vide__titre { font-family: var(--f-titre); font-style: italic; font-size: 22px; color: var(--encre); }
.m-vide__texte { color: var(--terre); max-width: 380px; margin-top: 4px; font-size: 14px; }
.m-vide__action { margin-top: 18px; }
</style>
