<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Visionneuse de photos (galerie, frise) : plein écran, précédente / suivante (boutons, flèches du clavier,
// glissé du doigt), Échap pour fermer, focus gardé dans la fenêtre puis rendu au déclencheur.
const props = defineProps<{ images: { url: string; largeur?: number; hauteur?: number }[] }>()
const lIndex = defineModel<number | null>({ default: null })

const lOuverte = computed(() => lIndex.value !== null && lIndex.value >= 0 && lIndex.value < props.images.length)
const lImage = computed(() => (lOuverte.value ? props.images[lIndex.value!] : null))
const lFenetre = ref<HTMLElement | null>(null)
let mAvant: HTMLElement | null = null

function fermer() { lIndex.value = null }
function aller(pD: number) {
  if (!lOuverte.value || props.images.length < 2) return
  lIndex.value = (lIndex.value! + pD + props.images.length) % props.images.length
}
function clavier(pE: KeyboardEvent) {
  if (!lOuverte.value) return
  if (pE.key === 'Escape') { pE.preventDefault(); fermer() }
  else if (pE.key === 'ArrowRight') aller(1)
  else if (pE.key === 'ArrowLeft') aller(-1)
  else if (pE.key === 'Tab') {
    const lF = [...(lFenetre.value?.querySelectorAll<HTMLElement>('button') ?? [])]
    if (!lF.length) return
    const lI = lF.indexOf(document.activeElement as HTMLElement)
    pE.preventDefault()
    lF[(lI + (pE.shiftKey ? -1 : 1) + lF.length) % lF.length].focus()
  }
}
// Glissé horizontal
let mDepart: { x: number; y: number } | null = null
function debut(pE: PointerEvent) { mDepart = { x: pE.clientX, y: pE.clientY } }
function fin(pE: PointerEvent) {
  if (!mDepart) return
  const lDx = pE.clientX - mDepart.x; const lDy = pE.clientY - mDepart.y
  mDepart = null
  if (Math.abs(lDx) > 50 && Math.abs(lDx) > Math.abs(lDy)) aller(lDx < 0 ? 1 : -1)
  else if (lDy > 90 && Math.abs(lDy) > Math.abs(lDx)) fermer()
}
watch(lOuverte, async (pO) => {
  if (pO) {
    mAvant = document.activeElement as HTMLElement
    document.addEventListener('keydown', clavier)
    document.documentElement.style.overflow = 'hidden'
    await nextTick(); lFenetre.value?.querySelector<HTMLElement>('.fpv__fermer')?.focus()
  } else {
    document.removeEventListener('keydown', clavier)
    document.documentElement.style.overflow = ''
    mAvant?.focus?.()
  }
})
onBeforeUnmount(() => { document.removeEventListener('keydown', clavier); document.documentElement.style.overflow = '' })
</script>

<template>
  <Teleport to="body">
    <Transition name="fpv">
      <div v-if="lOuverte && lImage" ref="lFenetre" class="carnet fpv" role="dialog" aria-modal="true" aria-label="Visionneuse de photos" @click.self="fermer">
        <figure class="fpv__cadre" @pointerdown="debut" @pointerup="fin" @click.self="fermer">
          <img :key="lImage.url" :src="lImage.url" alt="" class="fpv__image" decoding="async">
        </figure>
        <p v-if="images.length > 1" class="fpv__compte">{{ lIndex! + 1 }} / {{ images.length }}</p>
        <button type="button" class="fpv__fermer" aria-label="Fermer la visionneuse" @click="fermer"><MIcone nom="croix" :taille="22" /></button>
        <template v-if="images.length > 1">
          <button type="button" class="fpv__nav fpv__nav--g" aria-label="Photo précédente" @click="aller(-1)"><MIcone nom="chevronG" :taille="26" /></button>
          <button type="button" class="fpv__nav fpv__nav--d" aria-label="Photo suivante" @click="aller(1)"><MIcone nom="chevronD" :taille="26" /></button>
        </template>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.fpv { position: fixed; inset: 0; z-index: 300; background: rgba(28, 21, 16, 0.94); display: flex; align-items: center; justify-content: center; padding: calc(56px + env(safe-area-inset-top)) 12px calc(56px + env(safe-area-inset-bottom)); }
.fpv__cadre { margin: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; touch-action: pan-y; }
.fpv__image { max-width: 100%; max-height: 100%; object-fit: contain; box-shadow: 0 30px 60px -30px rgba(0, 0, 0, 0.8); animation: fpv-entre 260ms ease both; user-select: none; -webkit-user-drag: none; }
@keyframes fpv-entre { from { opacity: 0; transform: scale(0.985); } to { opacity: 1; transform: none; } }
.fpv__compte { position: absolute; top: calc(18px + env(safe-area-inset-top)); left: 0; right: 0; margin: 0; text-align: center; font-size: 12px; letter-spacing: 0.2em; color: rgba(250, 246, 238, 0.75); }
.fpv__fermer, .fpv__nav { position: absolute; display: grid; place-items: center; width: 48px; height: 48px; padding: 0; border: 0; background: none; color: #faf6ee; border-radius: var(--r); }
.fpv__fermer { top: calc(6px + env(safe-area-inset-top)); right: 6px; }
.fpv__nav { top: 50%; margin-top: -24px; }
.fpv__nav--g { left: 4px; } .fpv__nav--d { right: 4px; }
.fpv__fermer:focus-visible, .fpv__nav:focus-visible { outline: 1.5px solid #faf6ee; outline-offset: -4px; }
@media (hover: none) { .fpv__nav { top: auto; bottom: calc(6px + env(safe-area-inset-bottom)); margin-top: 0; } .fpv__nav--g { left: 30%; } .fpv__nav--d { right: 30%; } }
.fpv-enter-active, .fpv-leave-active { transition: opacity 200ms; }
.fpv-enter-from, .fpv-leave-to { opacity: 0; }
</style>
