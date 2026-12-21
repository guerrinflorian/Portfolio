<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Menu déroulant d'actions. Slot `declencheur` reçoit { basculer, ouvert } ; slot default = éléments MMenuElement.

const props = withDefaults(defineProps<{ alignement?: 'gauche' | 'droite' }>(), { alignement: 'droite' })
const lOuvert = ref(false)
const lRacine = ref<HTMLElement | null>(null)
function basculer() { lOuvert.value = !lOuvert.value }
function fermer() { lOuvert.value = false }
function surClic(pE: MouseEvent) { if (lRacine.value && !lRacine.value.contains(pE.target as Node)) fermer() }
onMounted(() => document.addEventListener('mousedown', surClic))
onBeforeUnmount(() => document.removeEventListener('mousedown', surClic))
provide('m-menu-fermer', fermer)
</script>

<template>
  <div ref="lRacine" class="m-menu">
    <slot name="declencheur" :basculer="basculer" :ouvert="lOuvert" />
    <Transition name="m-menu">
      <div v-if="lOuvert" class="m-menu__liste" :class="`m-menu__liste--${props.alignement}`" role="menu" @keydown.esc="fermer">
        <slot />
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.m-menu { position: relative; display: inline-block; }
.m-menu__liste {
  position: absolute; top: calc(100% + 6px); z-index: 120; min-width: 210px; padding: 6px 0;
  background: var(--papier-clair); border: 1px solid var(--lin-fonce); border-radius: var(--r); box-shadow: var(--ombre-levee);
}
.m-menu__liste--droite { right: 0; }
.m-menu__liste--gauche { left: 0; }
.m-menu-enter-active, .m-menu-leave-active { transition: opacity 140ms, transform 140ms; }
.m-menu-enter-from, .m-menu-leave-to { opacity: 0; transform: translateY(-4px); }
</style>
