<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Petite fenêtre centrée (confirmation, saisie courte). Voir aussi useConfirmation() pour l'usage impératif.

const props = withDefaults(defineProps<{ ouvert: boolean; titre?: string; largeur?: number }>(), { largeur: 420 })
const emit = defineEmits<{ fermer: [] }>()
function surTouche(pE: KeyboardEvent) { if (pE.key === 'Escape' && props.ouvert) emit('fermer') }
onMounted(() => window.addEventListener('keydown', surTouche))
onBeforeUnmount(() => window.removeEventListener('keydown', surTouche))
</script>

<template>
  <Teleport to="body">
    <Transition name="m-fenetre">
      <div v-if="ouvert" class="carnet m-fenetre" @mousedown.self="emit('fermer')">
        <div class="m-fenetre__carte carnet-grain" :style="{ maxWidth: `${largeur}px` }" role="dialog" :aria-label="titre">
          <h2 v-if="titre" class="t-sous-titre m-fenetre__titre">{{ titre }}</h2>
          <div class="m-fenetre__corps"><slot /></div>
          <div v-if="$slots.pied" class="m-fenetre__pied"><slot name="pied" /></div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.m-fenetre { position: fixed; inset: 0; z-index: 260; display: grid; place-items: center; padding: 20px; background: rgba(51, 37, 27, 0.32); }
.m-fenetre__carte {
  width: 100%; border: 1px solid var(--lin-fonce); border-radius: var(--r); box-shadow: var(--ombre-levee);
  padding: 26px 26px 20px; position: relative;
}
.m-fenetre__carte::before { content: ''; position: absolute; inset: 5px; border: 1px solid var(--lin); pointer-events: none; }
.m-fenetre__titre { margin-bottom: 10px; }
.m-fenetre__corps { color: var(--terre); position: relative; }
.m-fenetre__pied { display: flex; justify-content: flex-end; gap: 10px; margin-top: 22px; position: relative; flex-wrap: wrap; }
.m-fenetre-enter-active, .m-fenetre-leave-active { transition: opacity 180ms ease; }
.m-fenetre-enter-active .m-fenetre__carte, .m-fenetre-leave-active .m-fenetre__carte { transition: transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1); }
.m-fenetre-enter-from, .m-fenetre-leave-to { opacity: 0; }
.m-fenetre-enter-from .m-fenetre__carte { transform: translateY(8px) scale(0.99); }
</style>
