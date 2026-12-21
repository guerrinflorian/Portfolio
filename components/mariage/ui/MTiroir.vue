<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Tiroir d'édition : glisse depuis la droite sur ordinateur, monte du bas sur téléphone.
// Échap ou clic sur le voile pour fermer. Slots : default (corps), pied (actions).

const props = withDefaults(defineProps<{ ouvert: boolean; titre?: string; surtitre?: string; largeur?: number }>(), { largeur: 460 })
const emit = defineEmits<{ fermer: [] }>()

function surTouche(pE: KeyboardEvent) { if (pE.key === 'Escape' && props.ouvert) emit('fermer') }
onMounted(() => window.addEventListener('keydown', surTouche))
onBeforeUnmount(() => window.removeEventListener('keydown', surTouche))
watch(() => props.ouvert, (pO) => { if (import.meta.client) document.documentElement.style.overflow = pO ? 'hidden' : '' })
onBeforeUnmount(() => { if (import.meta.client) document.documentElement.style.overflow = '' })
</script>

<template>
  <Teleport to="body">
    <Transition name="m-tiroir">
      <div v-if="ouvert" class="carnet m-tiroir" @mousedown.self="emit('fermer')">
        <aside class="m-tiroir__panneau carnet-grain" :style="{ '--largeur': `${largeur}px` }" role="dialog" :aria-label="titre">
          <header class="m-tiroir__tete">
            <div class="pousse">
              <p v-if="surtitre" class="t-capitales">{{ surtitre }}</p>
              <h2 class="t-sous-titre">{{ titre }}</h2>
            </div>
            <MBoutonIcone icone="croix" titre="Fermer" @click="emit('fermer')" />
          </header>
          <div class="m-tiroir__corps"><slot /></div>
          <footer v-if="$slots.pied" class="m-tiroir__pied"><slot name="pied" /></footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.m-tiroir { position: fixed; inset: 0; z-index: 200; background: rgba(51, 37, 27, 0.28); display: flex; justify-content: flex-end; }
.m-tiroir__panneau {
  width: min(var(--largeur), 100vw); height: 100%; display: flex; flex-direction: column;
  border-left: 1px solid var(--lin-fonce); box-shadow: var(--ombre-levee);
}
.m-tiroir__tete { display: flex; align-items: flex-start; gap: 12px; padding: 22px 24px 16px; border-bottom: 1px dashed var(--lin); }
.m-tiroir__corps { flex: 1; overflow-y: auto; padding: 22px 24px 28px; overscroll-behavior: contain; }
.m-tiroir__pied { display: flex; gap: 10px; align-items: center; padding: 14px 24px calc(14px + env(safe-area-inset-bottom)); border-top: 1px solid var(--lin); background: var(--papier-clair); }
.m-tiroir-enter-active, .m-tiroir-leave-active { transition: background 220ms ease; }
.m-tiroir-enter-active .m-tiroir__panneau, .m-tiroir-leave-active .m-tiroir__panneau { transition: transform 280ms cubic-bezier(0.2, 0.8, 0.2, 1); }
.m-tiroir-enter-from, .m-tiroir-leave-to { background: transparent; }
.m-tiroir-enter-from .m-tiroir__panneau, .m-tiroir-leave-to .m-tiroir__panneau { transform: translateX(100%); }
@media (max-width: 720px) {
  .m-tiroir { align-items: flex-end; }
  .m-tiroir__panneau { width: 100vw; height: auto; max-height: 92dvh; border-left: 0; border-top: 1px solid var(--lin-fonce); }
  .m-tiroir-enter-from .m-tiroir__panneau, .m-tiroir-leave-to .m-tiroir__panneau { transform: translateY(100%); }
}
</style>
