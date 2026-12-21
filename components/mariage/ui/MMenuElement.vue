<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
defineProps<{ icone?: string; danger?: boolean }>()
const emit = defineEmits<{ click: [] }>()
const lFermer = inject<() => void>('m-menu-fermer', () => {})
</script>

<template>
  <button type="button" role="menuitem" class="m-me" :class="{ 'm-me--danger': danger }" @click="emit('click'); lFermer()">
    <MIcone v-if="icone" :nom="icone" :taille="16" />
    <span><slot /></span>
  </button>
</template>

<style scoped>
.m-me { display: flex; align-items: center; gap: 10px; width: 100%; padding: 8px 14px; background: none; border: 0; text-align: left; font: inherit; font-size: 14px; color: var(--encre); }
.m-me:hover { background: var(--papier-fonce); }
.m-me .m-icone { color: var(--terre); }
.m-me--danger, .m-me--danger .m-icone { color: var(--brique); }
</style>
