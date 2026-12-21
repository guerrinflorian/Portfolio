<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Petits bandeaux de confirmation en bas de l'écran (« Enregistré », « Lien copié »…), avec action Annuler possible.
const { liste, retirer } = useToast()
</script>

<template>
  <Teleport to="body">
    <div class="carnet m-toasts" aria-live="polite">
      <TransitionGroup name="m-toast">
        <div v-for="lT in liste" :key="lT.id" class="m-toast" :class="`m-toast--${lT.sorte}`">
          <MIcone :nom="lT.sorte === 'erreur' ? 'alerte' : 'coche'" :taille="16" />
          <span class="pousse">{{ lT.texte }}</span>
          <button v-if="lT.action" type="button" class="m-toast__action" @click="lT.action.faire(); retirer(lT.id)">{{ lT.action.libelle }}</button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.m-toasts { position: fixed; left: 50%; bottom: calc(22px + env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 300; display: flex; flex-direction: column; gap: 8px; align-items: center; pointer-events: none; width: max-content; max-width: calc(100vw - 24px); }
@media (max-width: 720px) { .m-toasts { bottom: calc(78px + env(safe-area-inset-bottom)); } }
.m-toast {
  pointer-events: auto; display: flex; align-items: center; gap: 10px;
  padding: 10px 14px 10px 13px; min-width: 220px;
  background: var(--encre); color: var(--papier-clair); border-radius: var(--r);
  font-size: 14px; box-shadow: var(--ombre-levee);
}
.m-toast--erreur { background: var(--brique); }
.m-toast__action { background: none; border: 0; color: #e7d9c0; font: inherit; font-size: 11.5px; letter-spacing: 0.13em; text-transform: uppercase; font-weight: 500; padding: 2px 0 2px 10px; border-left: 1px solid rgba(255, 255, 255, 0.2); }
.m-toast__action:hover { color: #fff; }
.m-toast-enter-active, .m-toast-leave-active { transition: opacity 200ms, transform 200ms; }
.m-toast-enter-from, .m-toast-leave-to { opacity: 0; transform: translateY(8px); }
</style>
