<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Étiquette « à ficelle » (forme de tag de papeterie, œillet percé) pour les types d'invités et catégories.
// La teinte est stable pour un même texte (hachage) parmi des tons de la palette.

const props = defineProps<{ texte: string; teinte?: 'kraft' | 'sauge' | 'ocre' | 'brique' | 'lin' | 'encre' }>()

const mTeintes = ['kraft', 'sauge', 'ocre', 'lin', 'brique'] as const
const lTeinte = computed(() => {
  if (props.teinte) return props.teinte
  let lH = 0
  for (const lC of props.texte.toLowerCase()) lH = (lH * 31 + lC.charCodeAt(0)) >>> 0
  return mTeintes[lH % mTeintes.length]
})
</script>

<template>
  <span class="m-etiquette" :class="`m-etiquette--${lTeinte}`"><i class="m-etiquette__oeillet" />{{ texte }}</span>
</template>

<style scoped>
.m-etiquette {
  --fond: var(--kraft); --encre-tag: var(--brun);
  display: inline-flex; align-items: center; gap: 6px;
  height: 22px; padding: 0 9px 0 13px;
  font-size: 11.5px; font-weight: 500; letter-spacing: 0.04em; white-space: nowrap;
  color: var(--encre-tag); background: var(--fond);
  clip-path: polygon(7px 0, 100% 0, 100% 100%, 7px 100%, 0 50%);
  border-radius: 0 2px 2px 0;
}
.m-etiquette__oeillet { width: 4px; height: 4px; border-radius: 50%; background: var(--papier-clair); box-shadow: inset 0 0 0 0.75px color-mix(in srgb, var(--encre-tag) 40%, transparent); margin-left: -4px; }
.m-etiquette--kraft { --fond: #e6d6ba; --encre-tag: #5a3f2e; }
.m-etiquette--sauge { --fond: #dfe5d3; --encre-tag: #4e5d45; }
.m-etiquette--ocre { --fond: #f0e1c0; --encre-tag: #7a5a22; }
.m-etiquette--brique { --fond: #efdcd2; --encre-tag: #83402f; }
.m-etiquette--lin { --fond: #e9e2d5; --encre-tag: #5f5144; }
.m-etiquette--encre { --fond: var(--encre); --encre-tag: var(--papier-clair); }
</style>
