<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Bouton du carnet. Variantes : encre (principal), trait (secondaire), sauge (valider),
// discret (texte souligné au survol), danger. Taille : normal | petit.
import { NuxtLink } from '#components'

withDefaults(defineProps<{
  variante?: 'encre' | 'trait' | 'sauge' | 'discret' | 'danger'
  taille?: 'normal' | 'petit'
  icone?: string
  iconeApres?: string
  type?: 'button' | 'submit'
  charge?: boolean
  disabled?: boolean
  to?: string
  bloc?: boolean
}>(), { variante: 'encre', taille: 'normal', type: 'button' })
</script>

<template>
  <component
    :is="to ? NuxtLink : 'button'"
    :to="to"
    :type="to ? undefined : type"
    :disabled="disabled || charge"
    class="m-bouton"
    :class="[`m-bouton--${variante}`, `m-bouton--${taille}`, { 'm-bouton--charge': charge, 'm-bouton--bloc': bloc }]"
  >
    <MIcone v-if="icone" :nom="icone" :taille="taille === 'petit' ? 15 : 17" />
    <span v-if="$slots.default" class="m-bouton__texte"><slot /></span>
    <MIcone v-if="iconeApres" :nom="iconeApres" :taille="taille === 'petit' ? 15 : 17" />
  </component>
</template>

<style scoped>
.m-bouton {
  --fond: var(--encre); --texte: var(--papier-clair); --bord: var(--encre);
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  min-height: 40px; padding: 0 18px;
  font-family: var(--f-texte); font-size: 12px; font-weight: 500;
  letter-spacing: 0.13em; text-transform: uppercase; white-space: nowrap;
  color: var(--texte); background: var(--fond);
  border: 1px solid var(--bord); border-radius: var(--r);
  text-decoration: none; position: relative;
  transition: background var(--transition), color var(--transition), border-color var(--transition), transform 80ms;
  -webkit-tap-highlight-color: transparent;
}
.m-bouton:active:not(:disabled) { transform: translateY(1px); }
.m-bouton:disabled { opacity: 0.45; }
.m-bouton--petit { min-height: 32px; padding: 0 12px; font-size: 11px; gap: 6px; }
.m-bouton--bloc { width: 100%; }

.m-bouton--encre:hover:not(:disabled) { --fond: var(--noisette); --bord: var(--noisette); }

.m-bouton--trait { --fond: transparent; --texte: var(--brun); --bord: var(--lin-fonce); }
.m-bouton--trait:hover:not(:disabled) { --bord: var(--brun); --fond: var(--papier-clair); }

.m-bouton--sauge { --fond: var(--sauge-fonce); --bord: var(--sauge-fonce); --texte: #f6f4ec; }
.m-bouton--sauge:hover:not(:disabled) { --fond: #4f5e46; --bord: #4f5e46; }

.m-bouton--discret {
  --fond: transparent; --bord: transparent; --texte: var(--brun);
  padding: 0 6px; letter-spacing: 0.1em;
}
.m-bouton--discret .m-bouton__texte {
  background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat;
  transition: background-size var(--transition); padding-bottom: 2px;
}
.m-bouton--discret:hover:not(:disabled) .m-bouton__texte { background-size: 100% 1px; }

.m-bouton--danger { --fond: transparent; --texte: var(--brique); --bord: color-mix(in srgb, var(--brique) 45%, transparent); }
.m-bouton--danger:hover:not(:disabled) { --fond: var(--brique); --texte: #fbf3ee; --bord: var(--brique); }

.m-bouton--charge .m-bouton__texte { opacity: 0.35; }
.m-bouton--charge::after {
  content: ''; position: absolute; width: 14px; height: 14px; border-radius: 50%;
  border: 1.5px solid currentColor; border-right-color: transparent;
  animation: m-tourne 0.7s linear infinite;
}
@keyframes m-tourne { to { transform: rotate(360deg); } }
</style>
